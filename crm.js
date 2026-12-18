require('dotenv').config({quiet:true})
const axios = require('axios')
const fields = {name:'Name', species:'Species', light:'Light requirements'}
const api = axios.create({
  baseURL:'https://api.hubapi.com/crm/v3/',
  timeout:15000,
  headers:{Authorization:'Bearer ' + process.env.HUBSPOT_TOKEN}
})
module.exports = {api, fields}
