import {command,translate} from '../shared/logic.js';
const reply=(res,status,data)=>{res.statusCode=status;res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','no-store');res.end(JSON.stringify(data))};
export async function searchImages(query,fetcher=fetch){
  if(typeof query!=='string'||!query.trim()||query.length>100)throw new Error('Enter an image query up to 100 characters.');
  const params=new URLSearchParams({action:'query',format:'json',formatversion:'2',generator:'search',gsrsearch:query.trim()+' filetype:bitmap',gsrnamespace:'6',gsrlimit:'12',prop:'imageinfo',iiprop:'url|mime',iiurlwidth:'560'});
  const result=await fetcher('https://commons.wikimedia.org/w/api.php?'+params,{headers:{'User-Agent':'VISTA-Portfolio/2.0 (https://github.com/Harshi115/VISTA)','Accept':'application/json'},signal:AbortSignal.timeout(8000)});
  if(!result.ok)throw new Error('Wikimedia Commons could not complete the request. Try the external search link.');
  const body=await result.json();if(body.error)throw new Error('Wikimedia Commons returned an error.');
  const safe=(s)=>typeof s==='string'&&s.startsWith('https://')?s:null;
  return (body.query?.pages||[]).filter(p=>p.imageinfo?.[0]?.mime?.startsWith('image/')&&safe(p.imageinfo[0].thumburl)&&safe(p.imageinfo[0].descriptionurl)).map(p=>({title:p.title.replace(/^File:/,'').replace(/\.[a-z0-9]+$/i,''),thumb:safe(p.imageinfo[0].thumburl),original:safe(p.imageinfo[0].url),source:safe(p.imageinfo[0].descriptionurl)}));
}
async function readBody(req){
  if(req.body&&typeof req.body==='object')return req.body;
  if(typeof req.body==='string')return JSON.parse(req.body);
  let str='';for await(const chunk of req){str+=chunk;if(str.length>3000)throw new Error('Request is too large.')}return JSON.parse(str||'{}')
}
export default async function handler(req,res){
  if(req.method==='GET')return reply(res,200,{status:'ok',runtime:'Node.js',version:'2.0.0'});
  if(req.method!=='POST'){res.setHeader('Allow','GET, POST');return reply(res,405,{error:'Method not allowed.'})}
  let body;try{body=await readBody(req)}catch{return reply(res,400,{error:'Invalid JSON request.'})}
  if(!body||typeof body!=='object')return reply(res,400,{error:'Invalid request.'});
  const {action,text,from,to,query}=body;
  if(action==='command'){if(typeof text!=='string'||!text.trim()||text.length>300)return reply(res,400,{error:'Enter a command of 1–300 characters.'});return reply(res,200,command(text))}
  if(action==='translate')return reply(res,200,translate(text,from,to));
  if(action==='images'){if(typeof query!=='string'||!query.trim()||query.length>100)return reply(res,400,{error:'Enter an image query of 1–100 characters.'});try{return reply(res,200,{items:await searchImages(query)})}catch{return reply(res,503,{error:'Image search is temporarily unavailable. Try the external Commons search link.'})}}
  return reply(res,400,{error:'Unknown action.'})
}
