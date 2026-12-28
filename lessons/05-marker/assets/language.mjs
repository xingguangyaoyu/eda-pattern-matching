const key='marker05-language';
export function language(){
 const param=new URLSearchParams(location.search).get('lang');
 if(param==='zh'||param==='en')return param;
 try{return localStorage.getItem(key)==='en'?'en':'zh'}catch{return 'zh'}
}
export function rememberLanguage(lang){
 const url=new URL(location.href);
 url.searchParams.set('lang',lang);
 window.history.replaceState(null,'',url);
 try{localStorage.setItem(key,lang)}catch{/* URL still carries the choice. */}
}
