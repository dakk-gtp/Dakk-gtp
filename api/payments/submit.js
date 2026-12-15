import {createClient} from "@supabase/supabase-js";
export default async function handler(req,res){
 if(req.method!=="POST")return res.status(405).json({error:"Method not allowed"});
 try{
  if(!process.env.SUPABASE_URL||!process.env.SUPABASE_SERVICE_ROLE_KEY)
   return res.status(503).json({error:"Database is not configured."});
  const {utr,plan}=req.body||{};
  if(typeof utr!=="string"||! /^[A-Za-z0-9]{8,30}$/.test(utr))
   return res.status(400).json({error:"Enter a valid UTR/reference."});
  const prices={pro_monthly:99,power_monthly:199};
  if(!prices[plan])return res.status(400).json({error:"Invalid plan."});
  const auth=req.headers.authorization||"";
  if(!auth.startsWith("Bearer "))return res.status(401).json({error:"Please sign in before submitting payment."});
  const db=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY);
  const token=auth.slice(7);
  const {data:userData,error:userError}=await db.auth.getUser(token);
  if(userError||!userData.user)return res.status(401).json({error:"Session expired. Sign in again."});
  const {error}=await db.from("payment_requests").insert({
   user_id:userData.user.id,utr:utr.toUpperCase(),plan,amount_inr:prices[plan],status:"pending"
  });
  if(error){
   if(error.code==="23505")return res.status(409).json({error:"This UTR has already been submitted."});
   throw error;
  }
  return res.status(200).json({status:"pending"});
 }catch(e){return res.status(500).json({error:"Could not save payment request. Check database setup."});}
}
