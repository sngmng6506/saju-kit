import {createServer} from 'node:http';
import {pathToFileURL} from 'node:url';
import {Server} from '@modelcontextprotocol/sdk/server/index.js';
import {StreamableHTTPServerTransport} from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import {ListToolsRequestSchema,CallToolRequestSchema} from '@modelcontextprotocol/sdk/types.js';
import {calculate,selectResult,toolSchema,engineInfo,safeError} from './engine.mjs';

const tool={name:'analyze_comprehensive_chart',description:'Run the actual saju-kit comprehensive analysis engine. Returns exact JSON at the requested pointer or child pointers if too large. Distinguish exact returned evidence from conditional traditional interpretation; do not present unresolved judgments as engine conclusions. Traditional symbolic system, not validated prediction. Birth data are not persisted by this server. Explicit targets, age and gender are needed for corresponding optional modules. Korea uses the engine fixed 30-minute hour correction.',inputSchema:toolSchema,annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}};
function mcpServer(){
 const server=new Server({name:'saju-kit-mcp',version:'1.0.0'},{capabilities:{tools:{}},instructions:'Use analyze_comprehensive_chart to obtain actual engine evidence. Follow child pointers for large results; use the same inputs. Distinguish unresolved judgments from conditional interpretations. Explain traditional observations in accessible language, using the balanced interpretationContext for all domains when available; follow original evidence pointers and distinguish unavailable judgments. Do not overemphasize family or auxiliary symbols. Life event hypotheses are editorial alternatives, never event probabilities or guaranteed outcomes. Preserve required transit layers and read their source pointers.'});
 server.setRequestHandler(ListToolsRequestSchema,async()=>({tools:[tool]}));
 server.setRequestHandler(CallToolRequestSchema,async request=>{
  if(request.params.name!==tool.name)return {isError:true,content:[{type:'text',text:'Unknown tool'}]};
  try{const args=request.params.arguments??{};return {content:[{type:'text',text:JSON.stringify(selectResult(calculate(args),args))}]};}
  catch(e){return {isError:true,content:[{type:'text',text:JSON.stringify(safeError(e))}]};}
 });
 return server;
}
function send(res,status,value){
 res.writeHead(status,{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'});
 res.end(JSON.stringify(value));
}
async function body(req){
 if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']??''))throw Error('content type');
 const chunks=[];let total=0;
 for await(const chunk of req){total+=chunk.length;if(total>16384)throw Error('body too large');chunks.push(chunk);}
 return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
export function createApp(){
 // Global bounded token bucket. No IP or request body retained. No request logs.
 let tokens=12,last=Date.now(),active=0;
 function admit(){const now=Date.now();tokens=Math.min(12,tokens+(now-last)/1000);last=now;if(tokens<1||active>=4)return false;tokens--;active++;return true;}
 const app=createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  if(req.url==='/healthz'&&req.method==='GET')return send(res,200,{status:'ok',...engineInfo()});
  if(req.url!=='/mcp'&&req.url!=='/api/comprehensive')return send(res,404,{error:'not-found'});
  // Server-to-server only. Refuse browser origins (DNS rebinding/CSRF).
  if(req.headers.origin)return send(res,403,{error:'origin-not-allowed'});
  if(req.method!=='POST'){res.setHeader('Allow','POST');return send(res,405,{error:'method-not-allowed'});}
  if(!admit()){res.setHeader('Retry-After','3');return send(res,429,{error:'rate-limit'});}
  let server,transport;
  try{
   const input=await body(req);
   if(req.url==='/api/comprehensive'){
    try{res.setHeader('X-Saju-Engine-Commit',engineInfo().commit??'unknown');return send(res,200,calculate(input,{raw:true}));}
    catch(e){return send(res,400,{error:safeError(e)});}
   }
   if(Array.isArray(input))return send(res,400,{error:'batch-not-supported'});
   server=mcpServer();
   transport=new StreamableHTTPServerTransport({sessionIdGenerator:undefined,enableJsonResponse:true});
   await server.connect(transport);
   await transport.handleRequest(req,res,input);
  }catch(e){
   if(!res.headersSent)send(res,400,{error:'invalid-request'});
   else if(!res.writableEnded)res.end();
  }finally{
   if(server)await server.close().catch(()=>{});
   active--;
  }
 });
 app.requestTimeout=15000;app.headersTimeout=10000;app.keepAliveTimeout=5000;
 return app;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const port=Number(process.env.PORT??8080);
 createApp().listen(port,'0.0.0.0',()=>console.log('saju-kit MCP ready'));
}
