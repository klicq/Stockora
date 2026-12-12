import {categories,Data,iso,transact} from './domain';
const names=[
['SKF-compatible deep groove bearing 6205','Precision linear guide rail 400 mm','Tapered roller bearing 30206','Shaft coupling 25 mm','Flange bearing unit UCF204'],
['Hydraulic gear pump 25 L/min','Stainless steel ball valve DN25','Pressure regulator assembly','Hydraulic hose 3/8 in 2 m','Hydraulic cylinder seal kit'],
['Pneumatic cylinder 50 mm','Air preparation filter regulator','Pneumatic solenoid valve 24 V','Push-in elbow fitting 8 mm','Compressed air flow sensor'],
['Stainless steel hex bolt M12','Zinc plated socket screw M8','Lock nut M16 DIN 985','Flat washer M10 A2','Threaded rod M12 1 m'],
['Industrial proximity sensor M18','Motor contactor 18 A','DIN rail terminal block 4 mm','Emergency stop switch 22 mm','LED panel indicator 24 V'],
['Industrial drive belt A42','Timing pulley 24 tooth','Roller chain 08B 5 m','Sprocket 08B 18 tooth','Flexible jaw coupling 30 mm'],
['Industrial degreaser 5 L','Food grade bearing grease 1 kg','Threadlocker medium strength 50 ml','Absorbent maintenance pads 100 pack','Anti-corrosion spray 400 ml'],
['Digital torque wrench 20–100 Nm','Vernier caliper 150 mm','Hex key set 10 piece','Insulated screwdriver kit','Heavy duty puller 3 jaw']
];
const supplierNames=['Acciai Valtessa','Meccano Ventra','Tecnofluid Emilia','Nordelia Components','Officine Bravento','Elettro Virelli','Idraulica Sorelli','Pneumatica Ravera','Ferramenta Costa','Trasmissioni Beltrami','Manutenzione Alba','Utensili Ferraro'];
const contacts=['Marco Rinaldi','Giulia Serra','Paolo Ricci','Elisa Bianchi','Luca Moretti','Sofia Conti','Andrea Fabbri','Martina Greco','Davide Romano','Chiara Colombo','Stefano Galli','Valentina Ferri'];
const customerNames=['Roventa Machinery','Emilia Packaging Systems','Faberline Automation','Alpina Process Engineering','Ceramica Venturi','Rinaldi Food Equipment','Nordline Fabrication','Piacenza Assembly Works','Officine Milanesi','Tecnoimpianti Parma','Modena Mobility Parts','Valmar Bottling','Brenta Maintenance Group','Solferra Components','Linea Verde Manufacturing'];
const slug=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
export function seedData():Data{
 const warehouses=[{id:'wh-parma',name:'Parma Distribution Centre',city:'Parma, Italy',capacity:9200},{id:'wh-modena',name:'Modena Industrial Warehouse',city:'Modena, Italy',capacity:6800},{id:'wh-piacenza',name:'Piacenza Logistics Hub',city:'Piacenza, Italy',capacity:5100}];
 const suppliers=supplierNames.map((name,i)=>({id:`sup-${i+1}`,name,contact:contacts[i],email:`ordini@${slug(name)}.test`,phone:`+39 0521 ${String(410200+i*731).slice(0,6)}`,city:['Parma','Modena','Bologna','Reggio Emilia','Brescia','Verona'][i%6],country:'Italy',terms:i%3===0?'30 days':'45 days',notes:'Preferred regional supply partner.',categories:[categories[i%8]],lead:5+i%10}));
 const customers=customerNames.map((name,i)=>({id:`cus-${i+1}`,name,contact:contacts[(i+4)%12],email:`acquisti@${slug(name)}.test`,phone:`+39 0521 ${String(510300+i*573).slice(0,6)}`,city:['Parma','Modena','Piacenza','Bologna','Reggio Emilia'][i%5],country:'Italy',delivery:`${['Parma','Modena','Piacenza','Bologna','Reggio Emilia'][i%5]}, Italy`,terms:i%4===0?'60 days':'30 days',kind:i%3===0?'Manufacturer':'Industrial distributor',notes:'Business account in good standing.'}));
 const products=names.flatMap((group,c)=>group.map((name,j)=>({id:`prd-${c*5+j+1}`,sku:`${['BRG','HYD','PNE','FST','ELE','TRN','MNT','TLS'][c]}-${String(j+1).padStart(3,'0')}`,name,category:categories[c],supplierId:`sup-${[2,7,8,9,6,10,11,12][c]}`,cost:(900+c*1175+j*485),price:Math.round((900+c*1175+j*485)*1.62),threshold:12+(j%3)*8,unit:c===6?'pack':'pcs'})));
 for(const s of suppliers)s.categories=[...new Set(products.filter(p=>p.supplierId===s.id).map(p=>p.category))];
 const balances=products.flatMap((p,i)=>warehouses.map((w,k)=>({productId:p.id,warehouseId:w.id,physical:[2,14,36].includes(i)?0:[8,22,35].includes(i)?(k===0?5:0):(i+k)%13===0?0:24+(i*7+k*13)%95,reserved:0})));
 let d:Data={version:2,products,warehouses,suppliers,customers,purchases:[],sales:[],balances,movements:[],settings:{company:'Valtessa Industrial Supplies',language:'en',dateFormat:'DD/MM/YYYY',defaultWarehouse:'all',taxRate:22,notifications:true}};
 for(const b of balances)if(b.physical)d.movements.push({id:`MOV-${String(d.movements.length+1).padStart(4,'0')}`,date:new Date(`${iso(-75+(d.movements.length%18))}T09:00:00`).toISOString(),productId:b.productId,warehouseId:b.warehouseId,type:'Opening Balance',qty:b.physical,reference:'OPEN-2026',user:'Elena Moretti',reason:'Verified opening inventory'});
 for(let i=0;i<20;i++){
  const p=products[(i*3)%40],supplierId=p.supplierId,warehouseId=warehouses[i%3].id;
  const po={id:`po-${i+1}`,number:`PO-${String(260041+i)}`,supplierId,warehouseId,date:iso(-28+i),due:iso(-15+i*2),status:'Draft' as const,lines:[{productId:p.id,qty:24+(i%5)*12,unitCents:p.cost,received:0}],taxRate:22,activity:[`${iso(-28+i)} · Draft created`]};
  d=transact(d,{type:'purchaseSave',payload:po});if(i<17){d=transact(d,{type:'purchaseConfirm',payload:po.id});if(i<7){d=transact(d,{type:'purchaseReceive',payload:{id:po.id,amounts:{[p.id]:i<4?po.lines[0].qty:Math.floor(po.lines[0].qty/2)}}});d.movements[0].date=new Date(`${iso(-20+i*2)}T10:00:00`).toISOString()}}
 }
 for(let i=0;i<20;i++){
  const p=products[(i*2+5)%40],warehouseId=warehouses[i%3].id,qty=Math.min(5+i%7,d.balances.find(b=>b.productId===p.id&&b.warehouseId===warehouseId)!.physical);
  if(qty<1)continue;
  const so={id:`so-${i+1}`,number:`SO-${String(260118+i)}`,customerId:customers[i%15].id,warehouseId,date:iso(-20+i),due:iso(-8+i*2),status:'Draft' as const,lines:[{productId:p.id,qty,unitCents:p.price}],discountCents:i%4===0?500:0,taxRate:22,activity:[`${iso(-20+i)} · Draft created`]};
  d=transact(d,{type:'saleSave',payload:so});if(i<17){d=transact(d,{type:'saleConfirm',payload:so.id});if(i<8){d=transact(d,{type:'saleDispatch',payload:so.id});d.movements[0].date=new Date(`${iso(-12+i)}T15:30:00`).toISOString();if(i<5)d=transact(d,{type:'saleComplete',payload:so.id})}}
 }
 return d;
}
