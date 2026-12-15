export default async function handler(req,res){
 if(req.method!=="POST")return res.status(405).json({error:"Method not allowed"});
 try{
  const message=req.body?.message;
  if(typeof message!=="string"||!message.trim()||message.length>12000)
   return res.status(400).json({error:"Enter a message (maximum 12,000 characters)."});
  if(!process.env.OPENAI_API_KEY)return res.status(503).json({error:"OpenAI API key is not configured in Vercel."});
  const response=await fetch("https://api.openai.com/v1/responses",{
   method:"POST",headers:{"Content-Type":"application/json","Authorization":`Bearer ${process.env.OPENAI_API_KEY}`},
   body:JSON.stringify({model:process.env.OPENAI_MODEL||"gpt-4.1-mini",input:message})
  });
  const data=await response.json();
  if(!response.ok)return res.status(response.status).json({error:data.error?.message||"OpenAI request failed"});
  const reply=(data.output||[]).flatMap(x=>x.content||[]).filter(x=>x.type==="output_text").map(x=>x.text).join("\n");
  return res.status(200).json({reply:reply||"No text response returned."});
 }catch(e){return res.status(500).json({error:"Server error. Check Vercel function logs."});}
}
