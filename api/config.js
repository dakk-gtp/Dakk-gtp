export default function handler(req,res){
 res.setHeader("Cache-Control","no-store");
 res.status(200).json({
  upiId:process.env.UPI_ID||"",
  upiName:process.env.UPI_NAME||"DakGTV Studio",
  supabaseUrl:process.env.SUPABASE_URL||"",
  supabaseAnonKey:process.env.SUPABASE_ANON_KEY||""
 });
}
