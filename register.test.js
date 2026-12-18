const test = require('node:test')
const assert = require('node:assert/strict')
process.env.OBJECT_ID='2-123'
process.env.HUBSPOT_TOKEN='mock'
const app = require('./index')
const {api} = require('./crm')
test('Browse and add plants',async t=>{
  const server = app.listen(0,'127.0.0.1')
  await require('node:events').once(server,'listening')
  t.after(()=>server.close())
  const base = 'http://127.0.0.1:'+server.address().port
  const send = values=>fetch(base+'/update-cobj',{method:'POST',redirect:'manual',body:new URLSearchParams(values)})
  let saved
  api.defaults.adapter = async config=>{
    assert.equal(config.url,'objects/2-123')
    if(config.method==='post'){
      saved=JSON.parse(config.data)
      return {data:{},status:201}
    }
    assert.equal(config.params.properties,'name,species,light')
    return {status:200,data:config.params.after ? {results:[saved]} :
      {results:[{properties:{name:'<Fern>'}}],paging:{next:{after:'2'}}}}
  }
  const form = await (await fetch(base+'/update-cobj')).text()
  assert.match(form,/Return to the homepage/)
  assert.equal((form.match(/<input/g)||[]).length,3)
  assert.equal((await send({name:' '})).status,400)
  assert.equal(saved,undefined)
  const plant={name:'Aloe',species:'Aloe vera',light:'Sun'}
  const result=await send({...plant,extra:'ignore'})
  assert.equal(result.status,303)
  assert.equal(result.headers.get('location'),'/')
  assert.deepEqual(saved,{properties:plant})
  const html=await (await fetch(base)).text()
  for(const value of ['Add to this table','&lt;Fern&gt;',...Object.values(plant)]) assert.ok(html.includes(value))
})
