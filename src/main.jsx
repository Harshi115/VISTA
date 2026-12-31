import React,{useState,useRef,useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import {languages,speechTags,phrases,translate as offlineTranslate,command as offlineCommand} from '../shared/logic.js';
import './style.css';
import avatar from './assets/siphra.jpg';
import micIcon from '../Voice-main/mic-button.svg';
import speakerIcon from '../Voice-main/speaker.svg';
import copyIcon from '../Voice-main/copy.svg';

const sections=[['assistant','Assistant'],['images','Image search'],['translate','Translator'],['history','Activity']];
const suggestions=['Hello','Search images of mountains','Translate good morning to Hindi','What is the time','Open YouTube'];
async function api(body,signal){
  const r=await fetch('/api/vista',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal});
  const data=await r.json();if(!r.ok)throw Error(data.error||'Request failed.');return data;
}
function say(text,lang='en'){
  if(!('speechSynthesis' in window)||!text)return false;
  const utterance=new SpeechSynthesisUtterance(text);utterance.lang=speechTags[lang]||'en-US';speechSynthesis.cancel();speechSynthesis.speak(utterance);return true;
}
function App(){
 const [active,setActive]=useState('assistant'),[command,setCommand]=useState(''),[messages,setMessages]=useState([]),[busy,setBusy]=useState(false),[listening,setListening]=useState(false),[voiceStatus,setVoiceStatus]=useState(''),[apiStatus,setApiStatus]=useState('Checking API…'),[speakResponses,setSpeakResponses]=useState(false);
 const [query,setQuery]=useState(''),[imageItems,setImageItems]=useState([]),[imageBusy,setImageBusy]=useState(false),[imageMessage,setImageMessage]=useState('Search Wikimedia Commons for real images.'),[searched,setSearched]=useState('');
 const [from,setFrom]=useState('en'),[to,setTo]=useState('hi'),[phrase,setPhrase]=useState(''),[translation,setTranslation]=useState(null),[translationBusy,setTranslationBusy]=useState(false),[copyStatus,setCopyStatus]=useState(''),[history,setHistory]=useState([]);
 const recognition=useRef(null),searchAbort=useRef(null),searchSeq=useRef(0),translateSeq=useRef(0),commandSeq=useRef(0);
 const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
 useEffect(()=>{const ac=new AbortController();fetch('/api/vista',{signal:ac.signal}).then(r=>r.ok?r.json():Promise.reject()).then(d=>setApiStatus(d.status==='ok'?'Node API online':'Offline tools ready')).catch(()=>{if(!ac.signal.aborted)setApiStatus('Offline tools ready')});return()=>ac.abort()},[]);
 useEffect(()=>()=>{recognition.current?.abort();searchAbort.current?.abort();if('speechSynthesis'in window)speechSynthesis.cancel()},[]);
 function log(tool,detail){setHistory(items=>[{id:crypto.randomUUID(),tool,detail,time:new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})},...items].slice(0,40))}
 async function runSearch(value){
   const clean=value.trim().slice(0,100);if(!clean){setImageMessage('Enter a search term.');return}
   searchAbort.current?.abort();const ac=new AbortController();searchAbort.current=ac;const seq=++searchSeq.current;setQuery(clean);setSearched(clean);setActive('images');setImageBusy(true);setImageItems([]);setImageMessage('Searching Commons…');
   try{const data=await api({action:'images',query:clean},ac.signal);if(seq!==searchSeq.current)return;setImageItems(data.items||[]);setImageMessage(data.items?.length?data.items.length+' results from Wikimedia Commons':'No images found. Try a different keyword.');log('Image search',clean)}
   catch(e){if(seq===searchSeq.current&&e.name!=='AbortError')setImageMessage('Image search is unavailable right now. Open the Commons search below instead.')}
   finally{if(seq===searchSeq.current)setImageBusy(false)}
 }
 async function runTranslation(text=phrase,src=from,dst=to){
   const seq=++translateSeq.current;setTranslationBusy(true);setCopyStatus('');let data;
   try{data=await api({action:'translate',text,from:src,to:dst});data={...data,source:'Node API'}}
   catch{data={...offlineTranslate(text,src,dst),source:'Local fallback'}}
   if(seq!==translateSeq.current)return;setTranslation(data);setTranslationBusy(false);if(data.ok)log('Translation',languages[src]+' → '+languages[dst]+': '+text.trim())
 }
 async function runCommand(value=command){
   const text=value.trim().slice(0,300);if(!text||busy)return;const seq=++commandSeq.current;setCommand('');setBusy(true);let result;let source='Node API';
   try{result=await api({action:'command',text})}catch{result=offlineCommand(text);source='Local fallback'}
   if(seq!==commandSeq.current)return;setMessages(old=>[...old,{id:crypto.randomUUID(),input:text,result,source}].slice(-30));log('Assistant',text);setBusy(false);
   if(speakResponses&&!say(result.text))setVoiceStatus('Speech playback is not supported by this browser.');
   if(result.kind==='images')runSearch(result.query);
   if(result.kind==='translate'){setPhrase(result.query);setFrom('en');setTo(result.to);setActive('translate');runTranslation(result.query,'en',result.to)}
 }
 function startVoice(){
  if(listening){recognition.current?.stop();return}
  if(!Recognition){setVoiceStatus('Speech recognition is not available in this browser. Type your command instead.');return}
  try{const rec=new Recognition();recognition.current=rec;rec.lang='en-IN';rec.interimResults=false;rec.continuous=false;
    rec.onresult=e=>{const transcript=e.results[e.resultIndex][0].transcript;setCommand(transcript);setVoiceStatus('Transcript captured. Edit it or press Run command.')};
    rec.onerror=e=>{setVoiceStatus(e.error==='not-allowed'?'Microphone permission was denied. You can type instead.':'Could not recognize speech. Try again or type your command.');setListening(false)};
    rec.onend=()=>setListening(false);rec.start();setVoiceStatus('Listening… speak a command');setListening(true);
  }catch{setVoiceStatus('Could not start microphone. Type your command instead.');setListening(false)}
 }
 function switchTab(tab){if(tab!=='assistant'&&listening)recognition.current?.stop();setActive(tab);setCopyStatus('')}
 function usePhrase(text){translateSeq.current++;setTranslationBusy(false);setPhrase(text);setTranslation(null);setCopyStatus('')}
 function swapLanguages(){translateSeq.current++;setTranslationBusy(false);setFrom(to);setTo(from);if(translation?.ok)setPhrase(translation.text);setTranslation(null)}
 async function copyText(text){try{await navigator.clipboard.writeText(text);setCopyStatus('Copied.')}catch{setCopyStatus('Clipboard unavailable. Select the text and copy it manually.')}}
 const ext='https://commons.wikimedia.org/w/index.php?search='+encodeURIComponent(searched||query)+'&title=Special:MediaSearch&type=image';
 return (
  <div className={'app page-'+active}>
   <header className="site-header">
    <button className="wordmark" onClick={()=>switchTab('assistant')} aria-label="VISTA home">VISTA<span>.</span></button>
    <nav aria-label="Main navigation">
     {sections.map(([id,label])=><button key={id} className={'nav '+(active===id?'active':'')} onClick={()=>switchTab(id)} aria-current={active===id?'page':undefined}>{label}</button>)}
    </nav>
    <div className="health" role="status"><i className={apiStatus.includes('online')?'online':''}/>{apiStatus}</div>
   </header>
   <main>
    {active==='assistant'&&<section className="assistant-page">
     <div className="assistant-hero">
      <img className="siphra-avatar" src={avatar} alt="Siphra, the original VISTA virtual assistant" width="483" height="313"/>
      <h1>I'm <span className="siphra-name">Siphra</span>, Your <span className="virtual-assistant">Virtual Assistant</span></h1>
      <button aria-label={listening?'Stop listening':'Start voice recognition'} className={'mic-button '+(listening?'listening':'')} onClick={startVoice}>
       {listening?<span className="waveform" aria-hidden="true">{[0,1,2,3,4].map(i=><i key={i}/>)}</span>:<img src={micIcon} alt="" width="25" height="25"/>}
       {listening?'Listening… click to stop':'Click here to talk to me'}
      </button>
      <p className="feedback voice-feedback" role="status">{voiceStatus}</p>
      <form className="command-form" onSubmit={e=>{e.preventDefault();runCommand()}}>
       <label className="sr-only" htmlFor="command">Enter command</label>
       <input id="command" maxLength="300" value={command} onChange={e=>setCommand(e.target.value)} placeholder="Or type your command here" autoComplete="off"/>
       <button className="send-command" disabled={busy||!command.trim()}>{busy?'Running…':'Send'}</button>
      </form>
      <label className="toggle"><input type="checkbox" checked={speakResponses} onChange={e=>setSpeakResponses(e.target.checked)}/> Read replies aloud</label>
      <div className="suggestions" aria-label="Example commands">
       {suggestions.map(s=><button key={s} onClick={()=>runCommand(s)} disabled={busy}>{s}</button>)}
      </div>
     </div>
     {messages.length>0&&<div className="conversation">
      <div className="section-head"><h2>Conversation</h2><button onClick={()=>setMessages([])}>Clear conversation</button></div>
      <div className="messages" aria-live="polite">
       {messages.map(m=><article key={m.id}><div className="user-line">{m.input}</div><div className="reply"><strong>Siphra</strong><p>{m.result.text}</p>
        {m.result.kind==='link'&&<a className="link-button" href={m.result.url} target="_blank" rel="noopener noreferrer">Open link ↗</a>}
        <div className="reply-meta"><small>{m.source}</small><button onClick={()=>say(m.result.text)}>Listen</button></div>
       </div></article>)}
      </div>
     </div>}
     <p className="note assistant-note">Voice recognition depends on browser support. Siphra uses rule-based commands and a phrase dictionary.</p>
    </section>}
    {active==='images'&&<section className="search-page">
     <h1>Image search</h1>
     <form className="command-form search-form" onSubmit={e=>{e.preventDefault();runSearch(query)}}>
      <label className="sr-only" htmlFor="image-query">Search images</label>
      <input id="image-query" maxLength="100" value={query} placeholder="Search for images…" onChange={e=>setQuery(e.target.value)}/>
      <button className="send-command" disabled={imageBusy||!query.trim()}>{imageBusy?'Searching…':'Search'}</button>
     </form>
     <div className="suggestions">{['Sunflowers','Mountains','Architecture','Ocean'].map(s=><button key={s} onClick={()=>runSearch(s)} disabled={imageBusy}>{s}</button>)}</div>
     <div className="results-heading"><p className="feedback" role="status">{imageMessage}</p>{searched&&<a href={ext} target="_blank" rel="noreferrer">Search Commons directly ↗</a>}</div>
     <div className="image-grid">{imageItems.map((im,i)=><article key={im.source+i} className="image-card"><a href={im.source} target="_blank" rel="noreferrer"><img src={im.thumb} loading="lazy" alt={im.title} onError={e=>{e.currentTarget.style.visibility='hidden'}}/></a><div><h3>{im.title}</h3><a href={im.source} target="_blank" rel="noreferrer">License &amp; source ↗</a>{im.original&&<a href={im.original} target="_blank" rel="noreferrer">Original ↗</a>}</div></article>)}</div>
    </section>}
    {active==='translate'&&<section className="translation-page">
     <h1>Translator</h1>
     <div className="translator">
      <div className="translate-grid">
       <div className="translation-side">
        <label className="sr-only" htmlFor="phrase">Enter a phrase</label>
        <textarea id="phrase" rows="7" maxLength="300" value={phrase} onChange={e=>usePhrase(e.target.value)} placeholder="Enter text"/>
        <div className="select-area">
         <button className="icon-button" onClick={()=>say(phrase,from)} disabled={!phrase.trim()} aria-label="Listen to original" title="Listen"><img src={speakerIcon} alt=""/></button>
         <button className="icon-button" onClick={()=>copyText(phrase)} disabled={!phrase.trim()} aria-label="Copy original" title="Copy"><img src={copyIcon} alt=""/></button>
         <label className="sr-only" htmlFor="from-lang">From</label><select id="from-lang" value={from} onChange={e=>{translateSeq.current++;setTranslationBusy(false);setFrom(e.target.value);setTranslation(null)}}>{Object.entries(languages).map(([id,name])=><option key={id} value={id}>{name}</option>)}</select>
        </div>
       </div>
       <button onClick={swapLanguages} className="swap" aria-label="Swap languages" title="Swap languages">⇄</button>
       <div className="translation-side">
        <label className="sr-only" htmlFor="translated">Translation</label>
        <textarea id="translated" rows="7" readOnly value={translation?.ok?translation.text:''} placeholder="Translation"/>
        <div className="select-area">
         <button className="icon-button" onClick={()=>say(translation?.text,to)} disabled={!translation?.ok} aria-label="Listen to translation" title="Listen"><img src={speakerIcon} alt=""/></button>
         <button className="icon-button" onClick={()=>copyText(translation?.text)} disabled={!translation?.ok} aria-label="Copy translation" title="Copy"><img src={copyIcon} alt=""/></button>
         <label className="sr-only" htmlFor="to-lang">To</label><select id="to-lang" value={to} onChange={e=>{translateSeq.current++;setTranslationBusy(false);setTo(e.target.value);setTranslation(null)}}>{Object.entries(languages).map(([id,name])=><option key={id} value={id}>{name}</option>)}</select>
        </div>
       </div>
      </div>
      <button className="translate-button" disabled={!phrase.trim()||translationBusy} onClick={()=>runTranslation()}>{translationBusy?'Translating…':'Translate'}</button>
      <p className="feedback translation-feedback" role="status">{copyStatus||(translation?.ok?translation.source+' · '+(translation.mode==='same-language'?'Same language':'Phrase dictionary'):translation?.error||'')}</p>
     </div>
     <p className="note translation-note">Supports 20 everyday phrases in six languages, including offline fallback.</p>
     <div className="phrase-section">
      <h2>Try a phrase</h2>
      <div className="phrase-grid">{phrases.map((p,i)=><button key={i} onClick={()=>usePhrase(p[Object.keys(languages).indexOf(from)])}>{p[Object.keys(languages).indexOf(from)]}</button>)}</div>
     </div>
    </section>}
    {active==='history'&&<section className="history-page">
     <div className="section-head"><div><h1>Recent activity</h1><p className="note">Only stored in this tab.</p></div><button disabled={!history.length} onClick={()=>setHistory([])}>Clear history</button></div>
     {history.length?<div className="history">{history.map(h=><div key={h.id}><div><strong>{h.tool}</strong><p>{h.detail}</p></div><time>{h.time}</time></div>)}</div>:<p className="empty">No activity yet.</p>}
    </section>}
   </main>
   <footer><span>VISTA</span><a target="_blank" rel="noreferrer" href="https://github.com/Harshi115/VISTA">GitHub source ↗</a></footer>
  </div>
 )
}
createRoot(document.getElementById('root')).render(<App/>)
