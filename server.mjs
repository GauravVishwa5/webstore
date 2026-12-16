import {createServer} from 'node:http'
import {createHandler} from './handler.mjs'
const port=Number(process.env.PORT||4173)
const server=createServer(createHandler())
server.requestTimeout=20000
server.listen(port,'127.0.0.1',()=>console.log('Webstore listening at http://127.0.0.1:'+port))