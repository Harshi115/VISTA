export const languages={en:'English',hi:'Hindi',ta:'Tamil',de:'German',es:'Spanish',fr:'French'};
export const speechTags={en:'en-IN',hi:'hi-IN',ta:'ta-IN',de:'de-DE',es:'es-ES',fr:'fr-FR'};
export const phrases=[
 ['Hello','नमस्ते','வணக்கம்','Hallo','Hola','Bonjour'],
 ['Good morning','सुप्रभात','காலை வணக்கம்','Guten Morgen','Buenos días','Bonjour'],
 ['Good night','शुभ रात्रि','இனிய இரவு','Gute Nacht','Buenas noches','Bonne nuit'],
 ['How are you?','आप कैसे हैं?','நீங்கள் எப்படி இருக்கிறீர்கள்?','Wie geht es dir?','¿Cómo estás?','Comment ça va ?'],
 ['I am fine','मैं ठीक हूँ','நான் நன்றாக இருக்கிறேன்','Mir geht es gut','Estoy bien','Je vais bien'],
 ['Thank you','धन्यवाद','நன்றி','Danke','Gracias','Merci'],
 ['Please','कृपया','தயவுசெய்து','Bitte','Por favor','S’il vous plaît'],
 ['Sorry','माफ़ कीजिए','மன்னிக்கவும்','Entschuldigung','Lo siento','Désolé'],
 ['Yes','हाँ','ஆம்','Ja','Sí','Oui'],
 ['No','नहीं','இல்லை','Nein','No','Non'],
 ['Goodbye','अलविदा','பிரியாவிடை','Auf Wiedersehen','Adiós','Au revoir'],
 ['My name is','मेरा नाम है','என் பெயர்','Mein Name ist','Me llamo','Je m’appelle'],
 ['Where is the station?','स्टेशन कहाँ है?','நிலையம் எங்கே?','Wo ist der Bahnhof?','¿Dónde está la estación?','Où est la gare ?'],
 ['How much does it cost?','इसकी कीमत कितनी है?','இதன் விலை என்ன?','Wie viel kostet das?','¿Cuánto cuesta?','Combien ça coûte ?'],
 ['I need help','मुझे मदद चाहिए','எனக்கு உதவி வேண்டும்','Ich brauche Hilfe','Necesito ayuda','J’ai besoin d’aide'],
 ['Water','पानी','தண்ணீர்','Wasser','Agua','Eau'],
 ['I do not understand','मुझे समझ नहीं आया','எனக்கு புரியவில்லை','Ich verstehe nicht','No entiendo','Je ne comprends pas'],
 ['Have a nice day','आपका दिन शुभ हो','உங்களுக்கு நல்ல நாள் அமையட்டும்','Schönen Tag noch','Que tengas un buen día','Bonne journée'],
 ['Nice to meet you','आपसे मिलकर अच्छा लगा','உங்களை சந்தித்ததில் மகிழ்ச்சி','Schön, dich kennenzulernen','Mucho gusto','Enchanté'],
 ['See you later','फिर मिलेंगे','பிறகு சந்திப்போம்','Bis später','Hasta luego','À plus tard']
];
const codes=Object.keys(languages);
const normalized=s=>String(s).normalize('NFC').trim().toLocaleLowerCase().replace(/[¿¡?!.,।]/g,'').replace(/[’']/g,"'").replace(/\s+/g,' ');
export function translate(text,from,to){
  if(typeof text!=='string'||text.trim().length===0||text.length>300||!codes.includes(from)||!codes.includes(to))return {ok:false,error:'Enter a phrase and select supported languages.'};
  if(from===to)return {ok:true,text:text.trim(),mode:'same-language'};
  const row=phrases.find(p=>normalized(p[codes.indexOf(from)])===normalized(text));
  return row?{ok:true,text:row[codes.indexOf(to)],mode:'phrase-dictionary'}:{ok:false,error:'This phrase is not in the local dictionary. Try one of the suggested phrases.'};
}
export function command(text,now=new Date()){
  const input=String(text??'').trim().slice(0,300),q=input.toLowerCase();
  if(!input)return {kind:'message',text:'Type a command or use the microphone.'};
  const image=q.match(/^(?:find|search|show)(?:\s+(?:for|me))?\s+images?(?:\s+(?:of|for))?\s+(.+)/);
  if(image)return {kind:'images',query:input.slice(input.length-image[1].length),text:'Opening image search.'};
  const translation=input.match(/^translate\s+(.+?)\s+(?:to|into)\s+(english|hindi|tamil|german|spanish|french)\s*$/i);
  if(translation){const to=codes.find(c=>languages[c].toLowerCase()===translation[2].toLowerCase());return {kind:'translate',query:translation[1],to,text:'Opening the phrase translator.'}}
  if(/^(?:what(?:'s| is) the )?time(?: now)?[?]?$/i.test(q))return {kind:'message',text:'The current UTC time is '+now.toLocaleTimeString('en-GB',{timeZone:'UTC',hour:'2-digit',minute:'2-digit'})+'.'};
  if(/^(?:what(?:'s| is) the )?date[?]?$/i.test(q))return {kind:'message',text:'Today is '+now.toLocaleDateString('en-GB',{timeZone:'UTC',dateStyle:'full'})+' (UTC).'};
  if(/^(hi|hello|hey)[!.]?$/.test(q))return {kind:'message',text:'Hello! I can search images, translate supported phrases, open websites, and search the web.'};
  if(q.includes('who are you'))return {kind:'message',text:'I’m VISTA, a rule-based voice, image search and translation assistant.'};
  const sites={youtube:'https://www.youtube.com/',google:'https://www.google.com/',instagram:'https://www.instagram.com/',facebook:'https://www.facebook.com/',whatsapp:'https://web.whatsapp.com/'};
  const open=q.match(/^open\s+(youtube|google|instagram|facebook|whatsapp)$/);
  if(open)return {kind:'link',url:sites[open[1]],text:'Open '+open[1]+' using the link below.'};
  const search=input.replace(/^(search(?: the web)?(?: for)?|google)\s+/i,'');
  if(/^(search|google|what|how|why|who|define|where)\b/i.test(input))return {kind:'link',url:'https://www.google.com/search?q='+encodeURIComponent(search),text:'Search the web for “'+search+'”.'};
  return {kind:'message',text:'I don’t recognize that command. Try “search images of mountains”, “translate good morning to Hindi”, “open YouTube” or “what is the time”.'};
}
