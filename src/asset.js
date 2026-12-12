// The offline edition stores the exact same binary files in the HTML document.
export function asset(name){
 const el=document.getElementById('file-'+name)
 if(!el)return name
 const encoded=el.textContent,raw=atob(encoded),bin=new Uint8Array(raw.length)
 for(let i=0;i<raw.length;i++)bin[i]=raw.charCodeAt(i)
 const type=name.endsWith('png')?'image/png':name.endsWith('jpg')?'image/jpeg':name.endsWith('json')?'application/json':'application/octet-stream'
 el.remove()
 return URL.createObjectURL(new Blob([bin],{type}))
}
