import test from 'node:test';
import { rechne } from './laden.mjs';

const UMFELD = "let mode='game',slowFrames=0;const document={hidden:false};";
const lauf = pruefung => t => { t.diagnostic(JSON.stringify(rechne(['hero', 'river'], pruefung, { vorspann: UMFELD }))); };

test('Regler: jede dauerhaft langsame Bildzeit senkt die Aufloesung in Sekunden, ein einzelner Haenger nicht', lauf(() => {
 fitBuffer=()=>{};
 const dauer={};
 for(const ms of [50,80,100,115,116,125,230,600]){
  dyn=1;slowFrames=fastFrames=0;patience=135;raised=false;let zeit=0,erste=0;
  while(dyn>.625&&zeit<60000){adapt(min(.125,ms/1000));zeit+=ms;if(!erste&&dyn<1)erste=zeit}
  assert(dyn===.625,ms+' ms je Bild: Aufloesung bleibt bei '+dyn);
  assert(erste<=max(1300,ms*9),ms+' ms je Bild: erste Stufe erst nach '+erste+' ms');dauer[ms]=erste
 }
 dyn=1;slowFrames=fastFrames=0;
 for(let i=0;i<600;i++)adapt(i%30?.0167:.125);
 assert(dyn===1,'zwei Haenger je Sekunde senken nichts');
 return dauer
}));

test('Regler: kein Flackern zwischen zwei Groessen, freie Leistung wird wieder genutzt', lauf(() => {
 let wechsel=0;fitBuffer=()=>{wechsel++};
 // Bei voller Groesse zu langsam, eine Stufe darunter schnell. Ohne wachsende Wartezeit springt der Regler alle 3,6 s,
 // also rund 160-mal. Mit 2,7 bis 43 s Wartezeit bleiben rechnerisch hoechstens 20 Wechsel.
 dyn=1;slowFrames=fastFrames=0;patience=135;raised=false;
 let zeit=0;while(zeit<300){let dt=dyn===1?.05:.02;adapt(dt);zeit+=dt}
 assert(wechsel<=20,wechsel+' Wechsel in fuenf Minuten');
 // Last faellt weg: der Regler kommt trotzdem zurueck und vergisst die Fehlversuche.
 zeit=0;while(zeit<90){adapt(.0167);zeit+=.0167}
 assert(dyn===1&&patience===135,'zurueck auf voll: '+dyn+', Geduld '+patience);
 return {wechsel}
}));

test('Regler: ein Schirm mit 30 Bildern je Sekunde bekommt nach einem Haenger wieder die volle Groesse', lauf(() => {
 let wechsel=0;fitBuffer=()=>{wechsel++};
 // Stromsparen auf dem iPhone: der Schirm selbst zeigt nur 30 Bilder. Ein langer Haenger beim Laden senkt die Groesse.
 fresh12();let zeit=0;for(let i=0;i<12;i++)adapt(.125);assert(dyn<1,'Haenger senkt');
 while(dyn<1&&zeit<120){adapt(1/30);zeit+=1/30}
 assert(dyn===1,'bleibt bei '+dyn);assert(zeit<45,'erst nach '+zeit.toFixed(0)+' s');let zurueck=zeit;
 // Grenzfall: eine Stufe tiefer genau 30 Bilder, voll aber abwechselnd 33 und 50 ms. Volle Groesse darf hoechstens kurz probiert werden.
 fresh12();dyn=.875;wechsel=0;zeit=0;let holprig=0,n=0;
 while(zeit<300){let dt=dyn===1&&n++%2?.05:1/30;if(dyn===1)holprig+=dt;adapt(dt);zeit+=dt}
 assert(wechsel<=12&&holprig<12,wechsel+' Wechsel, '+holprig.toFixed(1)+' s holprig');
 return {zurueck:+zurueck.toFixed(1),wechsel,holprig:+holprig.toFixed(1)}
}));
