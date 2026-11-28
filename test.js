const E=require("../extension/engine.js"),{genericParse,ADAPTERS}=require("../extension/adapters.js");
let ok=0,bad=0;const t=(n,c)=>{c?ok++:(bad++,console.log("FAIL:",n))};
const it=(title,price,text="")=>({title,price,text,store:"X"});
const r=E.rank("paracetamol 500 mg tablet",[
 it("Paracetamol 500 mg Tablet - Strip of 20 tablets",40),it("Paracetamol 650 mg Tablet - Strip of 15 tablets",55),
 it("Paracetamol 500 mg ER Tablet - Strip of 10 tablets",48),it("Paracetamol 500 mg Syrup - Bottle of 60 ml",38),
 it("Crocin 500 Tablet - Strip of 15 tablets",30,"Composition: Paracetamol (500mg)"),it("Paracetamol 500 mg Tablet",30),
 it("Paracetamol Tablets IP 500 mg - Strip of 10 tablets",15),it("Ibuprofen 400 mg Tablet - Strip of 10 tablets",60)]);
t("cheapest first",r.match[0].perUnit===1.5&&r.match[0].title.includes("IP"));
t("ranked count (strip20, strip10, crocin strip15)",r.match.length===3);
t("strength/form/release/name rejected",r.rejected===4);
t("missing pack -> verify not ranked",r.verify.length===1&&r.verify[0].why.includes("pack size not found"));
t("unit prices",r.match.map(x=>x.perUnit).join()==="1.5,2,2");
const r2=E.rank("paracetamol",[it("Paracetamol 500 mg Tablet - Strip of 10 tablets",20),it("Paracetamol 500 mg Tablet - Strip of 20 tablets",30),
 it("Paracetamol 650 mg Tablet - Strip of 15 tablets",50)]);
t("no strength in query: mixed strengths not ranked together",r2.match.length===2&&r2.verify.length===1);
t("zero results message path",E.rank("zzz",[it("Paracetamol 500 mg",10)]).match.length===0);
const html=`<script type="application/ld+json">{"@type":"Product","name":"Paracetamol 500 mg Tablet Strip of 10 tablets","offers":{"price":"20"}}</script>
<script id="__NEXT_DATA__" type="application/json">{"props":{"items":[{"productName":"Crocin 500 Tablet strip of 15 tablets","salePrice":"31","slug":"/p/1","composition":"Paracetamol"}]}}</script>`;
const p=genericParse("https://s.com")(html);
t("generic parser reads JSON-LD and NEXT_DATA",p.length===2&&p[1].url==="https://s.com/p/1"&&p[1].price===31);
t("adapter urls",ADAPTERS.every(a=>/^https:\/\//.test(a.searchUrl("a b"))&&a.searchUrl("a b").includes("a%20b")));
const {parse1mg}=require("../extension/adapters.js");
const sample=JSON.stringify({data:{search_results:[{id:"1",name:"ParaCIP 500 Tablet",label:"strip of 10 tablets",marketer_name:"Cipla Ltd",available:true,prices:{mrp:"₹22.03",discounted_price:"₹18.3"},mix_panel_data:{mrp:22.03}},{id:"2",name:"Defenac P Silver Tablet",label:"strip of 10 tablets",available:false,prices:{mrp:"₹22.03"}}]}});
const o=parse1mg(sample,"paracetamol 500mg");
t("1mg parser",o.length===2&&o[0].price===18.3&&o[0].title==="ParaCIP 500 Tablet - strip of 10 tablets"&&o[1].title.endsWith("[sold out]")&&o[0].url.includes("1mg.com"));
t("1mg parser bad body",parse1mg("<html>",'x').length===0);
const r3=E.rank("paracetamol 500mg",[it("Kriam Pharma Paracetamol 500mg Tablet - 10 tablets",8.7),
 it("ParaCIP 500 Tablet - strip of 10 tablets",8.3),it("Chestoncold Cold Tablet - strip of 10 tablets",30),
 it("NT Spas 20 mg/500 mg Injection - vial of 1",90),it("Voltanec PR 100 mg/500mg Tablet - strip of 10 tablets",70),
 it("Crocin Advance 500mg Tablet - strip of 15 tablets",25)]);
t("1mg style: '- 10 tablets' pack parsed and ranked",r3.match.some(x=>x.title.startsWith("Kriam")&&x.qty===10&&x.perUnit===0.87));
t("alias brand (Crocin) ranked via reviewed alias... or verify",r3.match.concat(r3.verify).some(x=>x.title.startsWith("Crocin")));
t("ParaCIP -> verify (ingredient not stated), not ranked",r3.verify.some(x=>x.title.startsWith("ParaCIP"))&&!r3.match.some(x=>x.title.startsWith("ParaCIP")));
t("unrelated cold tablet rejected",!r3.match.concat(r3.verify).some(x=>x.title.startsWith("Chestoncold")));
t("injection and combo strength rejected",!r3.match.concat(r3.verify).some(x=>/Injection|Voltanec/.test(x.title)));
const r4=E.rank("dolo 650",[it("Dolo 650 Tablet - 15 tablets",30.1),it("Dolopar 650 Tablet - 15 tablets",32.13),
 it("Dolomed 650mg Tablet - 15 tablets",32.13),it("Dolo Xtraa Tablet - 15 tablets",48),it("Dolo 650mg Tablet - 20 tablets",40)]);
t("brand query: only whole-word brand ranked (not Dolopar/Dolomed)",r4.match.length===2&&r4.match.every(x=>/^Dolo 650/.test(x.title))&&r4.rejected===3);
t("bare number: unit-not-stated note shown",r4.match.some(x=>x.notes.includes("strength unit not stated in listing")));
t("brand query: same 650 group ranked together despite 'mg' wording",r4.match.length===2&&r4.verify.length===0);
console.log(`${ok} passed, ${bad} failed`);process.exit(bad?1:0)
