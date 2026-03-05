
let map;
let suministros=[];
let markers=[];
let seleccionado=null;
let lector="";

function login(){

lector=document.getElementById("lector").value;

if(lector===""){
alert("Ingrese nombre");
return;
}

document.getElementById("login").style.display="none";
document.getElementById("app").style.display="block";

initMap();

}

function initMap(){

navigator.geolocation.getCurrentPosition(pos=>{

map=L.map("map").setView([pos.coords.latitude,pos.coords.longitude],15);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19}).addTo(map);

});

}

function cargarExcel(){

let file=document.getElementById("excelFile").files[0];

if(!file){alert("Seleccione Excel");return;}

let reader=new FileReader();

reader.onload=function(e){

let data=new Uint8Array(e.target.result);
let workbook=XLSX.read(data,{type:"array"});
let sheet=workbook.Sheets[workbook.SheetNames[0]];

suministros=XLSX.utils.sheet_to_json(sheet);

dibujar();

};

reader.readAsArrayBuffer(file);

}

function dibujar(){

markers.forEach(m=>map.removeLayer(m));
markers=[];

suministros.forEach(s=>{

let color="blue";

let lecturas=JSON.parse(localStorage.getItem("lecturas")||"[]");
let ya=lecturas.find(l=>l.suministro==s.suministro);

if(ya){color="green"}

let m=L.circleMarker([parseFloat(s.lat),parseFloat(s.lon)],{
radius:8,
color:color
}).addTo(map);

m.on("click",()=>mostrar(s));

markers.push(m);

});

}

function mostrar(s){

seleccionado=s;

document.getElementById("titulo").innerText="Suministro: "+s.suministro;
document.getElementById("usuario").innerText="Usuario: "+s.usuario;
document.getElementById("direccion").innerText="Dirección: "+s.direccion;
document.getElementById("sector").innerText="Sector: "+(s.sector||"");
document.getElementById("ultima").innerText="Última lectura: "+s.lectura;

}

function guardar(){

if(!seleccionado){alert("Seleccione suministro");return;}

let lectura=document.getElementById("lectura").value;
let foto=document.getElementById("foto").files[0];

if(!lectura || !foto){
alert("Lectura y foto obligatoria");
return;
}

navigator.geolocation.getCurrentPosition(pos=>{

let registro={
suministro:seleccionado.suministro,
usuario:seleccionado.usuario,
lector:lector,
lectura:lectura,
obs:document.getElementById("obs").value,
lat:pos.coords.latitude,
lon:pos.coords.longitude,
fecha:new Date().toLocaleString()
};

let datos=JSON.parse(localStorage.getItem("lecturas")||"[]");

datos.push(registro);

localStorage.setItem("lecturas",JSON.stringify(datos));

alert("Lectura guardada");

dibujar();

});

}

function exportar(){

let datos=JSON.parse(localStorage.getItem("lecturas")||"[]");

if(datos.length==0){
alert("No hay lecturas");
return;
}

let ws=XLSX.utils.json_to_sheet(datos);
let wb=XLSX.utils.book_new();

XLSX.utils.book_append_sheet(wb,ws,"Lecturas");

XLSX.writeFile(wb,"lecturas_medidores.xlsx");

}

if("serviceWorker" in navigator){
navigator.serviceWorker.register("service-worker.js");
}
