const {api,fields} = require('./crm')
const fs = require('node:fs')
async function setup(){
  const account = process.env.ACCOUNT_ID
  if (!process.env.HUBSPOT_TOKEN || !/^\d+$/.test(account)) throw Error('Missing settings')
  const {data:info} = await api.get('https://api.hubapi.com/account-info/v3/details')
  if (String(info.portalId)!==account) throw Error('Account mismatch')
  const name = 'practicum_plant'
  const schemas = (await api.get('schemas')).data.results
  let schema = schemas.find(s=>s.name===name)
  if (!schema) {
    schema = (await api.post('schemas',{
      name, labels:{singular:'Plant',plural:'Plants'},
      primaryDisplayProperty:'name', requiredProperties:Object.keys(fields),
      associatedObjects:['CONTACT'],
      properties:Object.entries(fields).map(([name,label])=>({name,label,type:'string',fieldType:'text'}))
    })).data
  }
  const id = schema.objectTypeId
  if (!/^2-\d+$/.test(id)) throw Error('Invalid schema')
  const path = 'objects/'+id
  const existing = new Set()
  let after
  do {
    const {data} = await api.get(path,{params:{properties:'name',limit:100,after}})
    data.results.forEach(r=>existing.add(r.properties.name))
    after = data.paging?.next?.after
  } while(after)
  for(const [name,species,light] of [
    ['Swiss cheese plant','Monstera deliciosa','Bright indirect'],
    ['Snake plant','Dracaena trifasciata','Low to bright indirect'],
    ['Aloe','Aloe vera','Direct sun']
  ]) {
    if (!existing.has(name)) await api.post(path,{properties:{name,species,light}})
  }
  const link = 'https://app.hubspot.com/contacts/'+account+'/objects/'+id+'/views/all/list'
  const env = fs.readFileSync('.env','utf8').replace(/^OBJECT_ID=.*$/gm,'')
  fs.writeFileSync('.env',env.trim()+'\nOBJECT_ID='+id+'\n')
  fs.writeFileSync('README.md',fs.readFileSync('README.md','utf8').replace(/^Plant list.*$/m,'Plant list — [Open in HubSpot]('+link+')'))
  console.log(link)
}
setup().catch(e=>{
  console.error('Setup failed',e.response?.status || e.code || e.name,e.response?.data?.category || 'Check .env and permissions')
  process.exitCode=1
})
