const {api, fields} = require('./crm')
const express = require('express')
const app = express()
const path = 'objects/' + process.env.OBJECT_ID
app.set('view engine','pug')
app.locals.fields = fields
app.use(express.static('public'))
app.use(express.urlencoded({extended:false, limit:'10kb'}))

const title = 'Update Custom Object Form | Integrating With HubSpot I Practicum'
app.get('/update-cobj', (req,res) => res.render('updates',{title,values:{}}))

app.post('/update-cobj', async (req,res) => {
  const properties = {}
  for (const key of Object.keys(fields)) {
    const value = req.body?.[key]
    properties[key] = typeof value === 'string' ? value.trim() : ''
  }
  if (Object.values(properties).some(v => !v || v.length > 150)) {
    return res.status(400).render('updates',{title,values:properties,error:'Enter 1–150 characters in each field.'})
  }
  await api.post(path,{properties})
  res.redirect(303,'/')
})

app.get('/', async (req,res) => {
  const plants = []
  let after
  do {
    const params = {properties:Object.keys(fields).join(','),limit:100,after}
    const {data} = await api.get(path,{params})
    plants.push(...data.results.map(record => record.properties))
    after = data.paging?.next?.after
  } while (after)
  res.render('homepage',{title:'Plant register',plants})
})

app.use((err,req,res,next) => {
  console.error('Request failed',err.response?.status || err.code || err.name)
  res.status(502).send('Request failed. Check HubSpot configuration and the register before retrying.')
})
if (require.main === module) {
  if (!process.env.HUBSPOT_TOKEN || !/^2-\d+$/.test(process.env.OBJECT_ID))
    throw Error('Configure .env and run npm run setup first.')
  app.listen(3000,'127.0.0.1',()=>console.log('http://127.0.0.1:3000'))
}
module.exports = app
