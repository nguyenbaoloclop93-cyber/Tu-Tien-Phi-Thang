const legacyOwnerDigest='f7934494271ec62866b6a8de80481c26a0c2fea2e6dc547597e78bdcea58546d';
async function digest(value){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));
 return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
}
export async function access(request){
 const id=request.headers.get('oai-authenticated-user-id'),email=request.headers.get('oai-authenticated-user-email');
 const headers={'Cache-Control':'no-store, private','Vary':'Cookie','Content-Type':'application/json'};
 if(!id)return new Response('{}',{status:401,headers});
 const legacy=email&&await digest('ttpt-rc3-owner/'+email.trim().toLowerCase())===legacyOwnerDigest;
 const scope=await digest('ttpt-slot-owner/'+id);
 return Response.json({site:'tu-tien-phi-thang',scope,legacy:!!legacy},{headers});
}
