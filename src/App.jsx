window.storage = {
  get: async (k) => {
    const v = localStorage.getItem(k);
    return v ? { key: k, value: v } : null;
  },
  set: async (k, v) => {
    localStorage.setItem(k, String(v));
    return { key: k, value: v };
  },
  delete: async (k) => {
    localStorage.removeItem(k);
    return { key: k, deleted: true };
  },
  list: async () => ({ keys: Object.keys(localStorage) }),
};

import { useState, useRef, useEffect } from "react";
// ── ensure storage API exists (fallback for environments without it) ──
if (typeof window !== "undefined" && !window.storage) {
  const _store = {};
  window.storage = {
    get: async (k) => _store[k] ? { key:k, value:_store[k] } : null,
    set: async (k,v) => { _store[k]=v; return { key:k, value:v }; },
    delete: async (k) => { delete _store[k]; return { key:k, deleted:true }; },
    list: async () => ({ keys: Object.keys(_store) }),
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────────────────────────────────────
const GRADES = ["K-2","3-5","6-8","9-12"];
const GRADE_META = [
  { id:"K-2",  emoji:"🌱", color:"#FF6B6B", desc:"Kindergarten – Grade 2" },
  { id:"3-5",  emoji:"🌿", color:"#FFB347", desc:"Grade 3 – Grade 5" },
  { id:"6-8",  emoji:"🌳", color:"#4ECDC4", desc:"Grade 6 – Grade 8" },
  { id:"9-12", emoji:"🚀", color:"#A78BFA", desc:"Grade 9 – Grade 12" },
];
const TOPICS = {
  "K-2":  ["Addition","Subtraction","Counting","Shapes"],
  "3-5":  ["Multiplication","Division","Fractions","Word Problems"],
  "6-8":  ["Algebra","Geometry","Percentages","Integers"],
  "9-12": ["Linear Equations","Quadratics","Trigonometry","Statistics"],
};
const DIFF_META = {
  easy:   { label:"Easy",   emoji:"🌱", color:"#22c55e", pts:10, time:40 },
  medium: { label:"Medium", emoji:"⚡", color:"#facc15", pts:20, time:55 },
  hard:   { label:"Hard",   emoji:"🔥", color:"#f87171", pts:35, time:70 },
};
const AVATARS = ["🧒","🧑","👧","👦","🧑‍💻","👩‍🎓","👨‍🎓","🦸","🧙","🦊"];
const TOTAL = 10;

// ─────────────────────────────────────────────────────────────────────────────
// QUESTION BANK (15 per grade/topic/diff)
// ─────────────────────────────────────────────────────────────────────────────
const BANK = {
  "K-2":{
    Addition:{
      easy:[
        {q:"2 + 3 = ?",opts:["A) 4","B) 5","C) 6","D) 3"],ans:"B) 5",exp:"2+3=5!"},
        {q:"1 + 4 = ?",opts:["A) 3","B) 6","C) 4","D) 5"],ans:"D) 5",exp:"1+4=5!"},
        {q:"3 + 3 = ?",opts:["A) 5","B) 7","C) 6","D) 4"],ans:"C) 6",exp:"3+3=6!"},
        {q:"🍎 2 apples + 3 more = ?",opts:["A) 4","B) 6","C) 3","D) 5"],ans:"D) 5",exp:"2+3=5!"},
        {q:"0 + 5 = ?",opts:["A) 0","B) 4","C) 6","D) 5"],ans:"D) 5",exp:"0+5=5!"},
        {q:"4 + 1 = ?",opts:["A) 3","B) 6","C) 4","D) 5"],ans:"D) 5",exp:"4+1=5!"},
        {q:"🐶 2 dogs + 2 = ?",opts:["A) 2","B) 5","C) 3","D) 4"],ans:"D) 4",exp:"2+2=4!"},
        {q:"1 + 1 = ?",opts:["A) 0","B) 3","C) 1","D) 2"],ans:"D) 2",exp:"1+1=2!"},
        {q:"🌟 3 + 4 = ?",opts:["A) 5","B) 8","C) 6","D) 7"],ans:"D) 7",exp:"3+4=7!"},
        {q:"5 + 0 = ?",opts:["A) 0","B) 6","C) 4","D) 5"],ans:"D) 5",exp:"5+0=5!"},
        {q:"1 + 3 = ?",opts:["A) 2","B) 5","C) 3","D) 4"],ans:"D) 4",exp:"1+3=4!"},
        {q:"4 + 2 = ?",opts:["A) 4","B) 7","C) 5","D) 6"],ans:"D) 6",exp:"4+2=6!"},
        {q:"2 + 2 = ?",opts:["A) 2","B) 5","C) 3","D) 4"],ans:"D) 4",exp:"2+2=4!"},
        {q:"🍰 2 + 1 = ?",opts:["A) 1","B) 4","C) 2","D) 3"],ans:"D) 3",exp:"2+1=3!"},
        {q:"3 + 2 = ?",opts:["A) 4","B) 6","C) 3","D) 5"],ans:"D) 5",exp:"3+2=5!"},
      ],
      medium:[
        {q:"7 + 6 = ?",opts:["A) 12","B) 14","C) 11","D) 13"],ans:"D) 13",exp:"7+6=13!"},
        {q:"8 + 5 = ?",opts:["A) 12","B) 14","C) 11","D) 13"],ans:"D) 13",exp:"8+5=13!"},
        {q:"9 + 4 = ?",opts:["A) 12","B) 14","C) 11","D) 13"],ans:"D) 13",exp:"9+4=13!"},
        {q:"6 + 8 = ?",opts:["A) 13","B) 15","C) 12","D) 14"],ans:"D) 14",exp:"6+8=14!"},
        {q:"5 + 9 = ?",opts:["A) 13","B) 15","C) 12","D) 14"],ans:"D) 14",exp:"5+9=14!"},
        {q:"7 + 7 = ?",opts:["A) 13","B) 15","C) 12","D) 14"],ans:"D) 14",exp:"7+7=14!"},
        {q:"8 + 8 = ?",opts:["A) 14","B) 17","C) 15","D) 16"],ans:"D) 16",exp:"8+8=16!"},
        {q:"9 + 9 = ?",opts:["A) 16","B) 20","C) 17","D) 18"],ans:"D) 18",exp:"9+9=18!"},
        {q:"7 + 8 = ?",opts:["A) 13","B) 16","C) 14","D) 15"],ans:"D) 15",exp:"7+8=15!"},
        {q:"6 + 9 = ?",opts:["A) 13","B) 16","C) 14","D) 15"],ans:"D) 15",exp:"6+9=15!"},
        {q:"5 + 8 = ?",opts:["A) 11","B) 14","C) 12","D) 13"],ans:"D) 13",exp:"5+8=13!"},
        {q:"9 + 6 = ?",opts:["A) 13","B) 16","C) 14","D) 15"],ans:"D) 15",exp:"9+6=15!"},
        {q:"6 + 7 = ?",opts:["A) 11","B) 14","C) 12","D) 13"],ans:"D) 13",exp:"6+7=13!"},
        {q:"🍕 8 + 6 = ?",opts:["A) 12","B) 15","C) 13","D) 14"],ans:"D) 14",exp:"8+6=14!"},
        {q:"4 + 9 = ?",opts:["A) 11","B) 14","C) 12","D) 13"],ans:"D) 13",exp:"4+9=13!"},
      ],
      hard:[
        {q:"24 + 19 = ?",opts:["A) 41","B) 45","C) 40","D) 43"],ans:"D) 43",exp:"24+19=43!"},
        {q:"36 + 28 = ?",opts:["A) 62","B) 66","C) 60","D) 64"],ans:"D) 64",exp:"36+28=64!"},
        {q:"47 + 35 = ?",opts:["A) 80","B) 84","C) 78","D) 82"],ans:"D) 82",exp:"47+35=82!"},
        {q:"59 + 33 = ?",opts:["A) 90","B) 94","C) 88","D) 92"],ans:"D) 92",exp:"59+33=92!"},
        {q:"48 + 46 = ?",opts:["A) 92","B) 96","C) 90","D) 94"],ans:"D) 94",exp:"48+46=94!"},
        {q:"37 + 45 = ?",opts:["A) 80","B) 84","C) 78","D) 82"],ans:"D) 82",exp:"37+45=82!"},
        {q:"63 + 29 = ?",opts:["A) 90","B) 94","C) 88","D) 92"],ans:"D) 92",exp:"63+29=92!"},
        {q:"55 + 38 = ?",opts:["A) 91","B) 95","C) 89","D) 93"],ans:"D) 93",exp:"55+38=93!"},
        {q:"74 + 18 = ?",opts:["A) 90","B) 94","C) 88","D) 92"],ans:"D) 92",exp:"74+18=92!"},
        {q:"29 + 65 = ?",opts:["A) 92","B) 96","C) 90","D) 94"],ans:"D) 94",exp:"29+65=94!"},
        {q:"46 + 37 = ?",opts:["A) 81","B) 85","C) 79","D) 83"],ans:"D) 83",exp:"46+37=83!"},
        {q:"58 + 27 = ?",opts:["A) 83","B) 87","C) 81","D) 85"],ans:"D) 85",exp:"58+27=85!"},
        {q:"39 + 54 = ?",opts:["A) 91","B) 95","C) 89","D) 93"],ans:"D) 93",exp:"39+54=93!"},
        {q:"67 + 26 = ?",opts:["A) 91","B) 95","C) 89","D) 93"],ans:"D) 93",exp:"67+26=93!"},
        {q:"15 + 17 = ?",opts:["A) 30","B) 34","C) 28","D) 32"],ans:"D) 32",exp:"15+17=32!"},
      ],
    },
    Subtraction:{
      easy:[
        {q:"5 - 2 = ?",opts:["A) 2","B) 4","C) 1","D) 3"],ans:"D) 3",exp:"5-2=3!"},
        {q:"4 - 1 = ?",opts:["A) 2","B) 4","C) 5","D) 3"],ans:"D) 3",exp:"4-1=3!"},
        {q:"7 - 4 = ?",opts:["A) 2","B) 4","C) 1","D) 3"],ans:"D) 3",exp:"7-4=3!"},
        {q:"6 - 2 = ?",opts:["A) 2","B) 5","C) 3","D) 4"],ans:"D) 4",exp:"6-2=4!"},
        {q:"5 - 1 = ?",opts:["A) 3","B) 6","C) 2","D) 4"],ans:"D) 4",exp:"5-1=4!"},
        {q:"🍪 6 cookies eat 3. Left?",opts:["A) 2","B) 4","C) 5","D) 3"],ans:"D) 3",exp:"6-3=3!"},
        {q:"8 - 3 = ?",opts:["A) 4","B) 6","C) 3","D) 5"],ans:"D) 5",exp:"8-3=5!"},
        {q:"9 - 4 = ?",opts:["A) 4","B) 6","C) 3","D) 5"],ans:"D) 5",exp:"9-4=5!"},
        {q:"7 - 2 = ?",opts:["A) 4","B) 6","C) 3","D) 5"],ans:"D) 5",exp:"7-2=5!"},
        {q:"10 - 5 = ?",opts:["A) 4","B) 6","C) 3","D) 5"],ans:"D) 5",exp:"10-5=5!"},
        {q:"6 - 1 = ?",opts:["A) 4","B) 6","C) 3","D) 5"],ans:"D) 5",exp:"6-1=5!"},
        {q:"9 - 5 = ?",opts:["A) 3","B) 5","C) 2","D) 4"],ans:"D) 4",exp:"9-5=4!"},
        {q:"8 - 4 = ?",opts:["A) 3","B) 5","C) 2","D) 4"],ans:"D) 4",exp:"8-4=4!"},
        {q:"7 - 3 = ?",opts:["A) 3","B) 5","C) 2","D) 4"],ans:"D) 4",exp:"7-3=4!"},
        {q:"4 - 0 = ?",opts:["A) 0","B) 5","C) 3","D) 4"],ans:"D) 4",exp:"4-0=4!"},
      ],
      medium:[
        {q:"15 - 8 = ?",opts:["A) 6","B) 8","C) 5","D) 7"],ans:"D) 7",exp:"15-8=7!"},
        {q:"14 - 6 = ?",opts:["A) 7","B) 9","C) 6","D) 8"],ans:"D) 8",exp:"14-6=8!"},
        {q:"17 - 9 = ?",opts:["A) 7","B) 9","C) 6","D) 8"],ans:"D) 8",exp:"17-9=8!"},
        {q:"16 - 7 = ?",opts:["A) 8","B) 10","C) 7","D) 9"],ans:"D) 9",exp:"16-7=9!"},
        {q:"13 - 5 = ?",opts:["A) 7","B) 9","C) 6","D) 8"],ans:"D) 8",exp:"13-5=8!"},
        {q:"🎈 18 - 9 = ?",opts:["A) 8","B) 10","C) 7","D) 9"],ans:"D) 9",exp:"18-9=9!"},
        {q:"19 - 8 = ?",opts:["A) 10","B) 12","C) 9","D) 11"],ans:"D) 11",exp:"19-8=11!"},
        {q:"20 - 7 = ?",opts:["A) 11","B) 14","C) 12","D) 13"],ans:"D) 13",exp:"20-7=13!"},
        {q:"18 - 6 = ?",opts:["A) 11","B) 13","C) 10","D) 12"],ans:"D) 12",exp:"18-6=12!"},
        {q:"15 - 7 = ?",opts:["A) 7","B) 9","C) 6","D) 8"],ans:"D) 8",exp:"15-7=8!"},
        {q:"16 - 9 = ?",opts:["A) 6","B) 8","C) 5","D) 7"],ans:"D) 7",exp:"16-9=7!"},
        {q:"17 - 8 = ?",opts:["A) 8","B) 10","C) 7","D) 9"],ans:"D) 9",exp:"17-8=9!"},
        {q:"20 - 9 = ?",opts:["A) 10","B) 12","C) 9","D) 11"],ans:"D) 11",exp:"20-9=11!"},
        {q:"14 - 7 = ?",opts:["A) 6","B) 8","C) 5","D) 7"],ans:"D) 7",exp:"14-7=7!"},
        {q:"19 - 6 = ?",opts:["A) 12","B) 14","C) 11","D) 13"],ans:"D) 13",exp:"19-6=13!"},
      ],
      hard:[
        {q:"52 - 27 = ?",opts:["A) 23","B) 27","C) 21","D) 25"],ans:"D) 25",exp:"52-27=25!"},
        {q:"73 - 38 = ?",opts:["A) 33","B) 37","C) 31","D) 35"],ans:"D) 35",exp:"73-38=35!"},
        {q:"85 - 49 = ?",opts:["A) 34","B) 38","C) 32","D) 36"],ans:"D) 36",exp:"85-49=36!"},
        {q:"100 - 63 = ?",opts:["A) 35","B) 39","C) 33","D) 37"],ans:"D) 37",exp:"100-63=37!"},
        {q:"91 - 46 = ?",opts:["A) 43","B) 47","C) 41","D) 45"],ans:"D) 45",exp:"91-46=45!"},
        {q:"64 - 29 = ?",opts:["A) 33","B) 37","C) 31","D) 35"],ans:"D) 35",exp:"64-29=35!"},
        {q:"77 - 48 = ?",opts:["A) 27","B) 31","C) 25","D) 29"],ans:"D) 29",exp:"77-48=29!"},
        {q:"83 - 57 = ?",opts:["A) 24","B) 28","C) 22","D) 26"],ans:"D) 26",exp:"83-57=26!"},
        {q:"96 - 39 = ?",opts:["A) 55","B) 59","C) 53","D) 57"],ans:"D) 57",exp:"96-39=57!"},
        {q:"71 - 44 = ?",opts:["A) 25","B) 29","C) 23","D) 27"],ans:"D) 27",exp:"71-44=27!"},
        {q:"68 - 33 = ?",opts:["A) 33","B) 37","C) 31","D) 35"],ans:"D) 35",exp:"68-33=35!"},
        {q:"55 - 28 = ?",opts:["A) 25","B) 29","C) 23","D) 27"],ans:"D) 27",exp:"55-28=27!"},
        {q:"82 - 45 = ?",opts:["A) 35","B) 39","C) 33","D) 37"],ans:"D) 37",exp:"82-45=37!"},
        {q:"90 - 54 = ?",opts:["A) 34","B) 38","C) 32","D) 36"],ans:"D) 36",exp:"90-54=36!"},
        {q:"76 - 47 = ?",opts:["A) 27","B) 31","C) 25","D) 29"],ans:"D) 29",exp:"76-47=29!"},
      ],
    },
    Counting:{
      easy:[
        {q:"What comes after 5?",opts:["A) 4","B) 7","C) 5","D) 6"],ans:"D) 6",exp:"6 comes after 5!"},
        {q:"⭐⭐⭐ How many?",opts:["A) 2","B) 4","C) 1","D) 3"],ans:"D) 3",exp:"Count: 1,2,3!"},
        {q:"What comes before 4?",opts:["A) 2","B) 5","C) 4","D) 3"],ans:"D) 3",exp:"3 comes before 4!"},
        {q:"Biggest: 2, 5, 3?",opts:["A) 2","B) 3","C) 1","D) 5"],ans:"D) 5",exp:"5 is biggest!"},
        {q:"🍎🍎🍎🍎 How many?",opts:["A) 3","B) 5","C) 2","D) 4"],ans:"D) 4",exp:"Count: 1,2,3,4!"},
        {q:"Between 2 and 4?",opts:["A) 1","B) 4","C) 2","D) 3"],ans:"D) 3",exp:"3 is between 2 and 4!"},
        {q:"Count by 2s: 2, 4, ___",opts:["A) 5","B) 8","C) 4","D) 6"],ans:"D) 6",exp:"2,4,6!"},
        {q:"Smallest: 7, 2, 5?",opts:["A) 7","B) 5","C) 3","D) 2"],ans:"D) 2",exp:"2 is smallest!"},
        {q:"After 9?",opts:["A) 8","B) 11","C) 9","D) 10"],ans:"D) 10",exp:"10 comes after 9!"},
        {q:"Count by 5s: 5, 10, ___",opts:["A) 12","B) 20","C) 14","D) 15"],ans:"D) 15",exp:"5,10,15!"},
        {q:"Greatest: 4,1,6,3?",opts:["A) 4","B) 3","C) 1","D) 6"],ans:"D) 6",exp:"6 is greatest!"},
        {q:"2, 4, 6, ___ ?",opts:["A) 7","B) 9","C) 6","D) 8"],ans:"D) 8",exp:"Count by 2s!"},
        {q:"Before 8?",opts:["A) 6","B) 9","C) 8","D) 7"],ans:"D) 7",exp:"7 comes before 8!"},
        {q:"🌟 Fingers on 2 hands?",opts:["A) 8","B) 12","C) 6","D) 10"],ans:"D) 10",exp:"5+5=10!"},
        {q:"Count by 10s: 10, 20, ___",opts:["A) 25","B) 40","C) 22","D) 30"],ans:"D) 30",exp:"10,20,30!"},
      ],
      medium:[
        {q:"Tens in 50?",opts:["A) 4","B) 6","C) 3","D) 5"],ans:"D) 5",exp:"50=5 tens!"},
        {q:"3 tens + 7 ones?",opts:["A) 30","B) 40","C) 28","D) 37"],ans:"D) 37",exp:"30+7=37!"},
        {q:"14 is?",opts:["A) Odd","B) Both","C) Neither","D) Even"],ans:"D) Even",exp:"14 ends in 4 — even!"},
        {q:"Count by 3s: 3,6,9,___",opts:["A) 11","B) 13","C) 10","D) 12"],ans:"D) 12",exp:"3,6,9,12!"},
        {q:"Ones in 45?",opts:["A) 4","B) 6","C) 3","D) 5"],ans:"D) 5",exp:"45=4 tens+5 ones!"},
        {q:"2 tens + 9 ones?",opts:["A) 20","B) 30","C) 19","D) 29"],ans:"D) 29",exp:"20+9=29!"},
        {q:"Count by 4s: 4,8,12,___",opts:["A) 14","B) 18","C) 13","D) 16"],ans:"D) 16",exp:"4,8,12,16!"},
        {q:"27 is?",opts:["A) Even","B) Both","C) Neither","D) Odd"],ans:"D) Odd",exp:"27 ends in 7 — odd!"},
        {q:"Count by 6s: 6,12,18,___",opts:["A) 22","B) 26","C) 21","D) 24"],ans:"D) 24",exp:"6,12,18,24!"},
        {q:"5 tens + 3 ones?",opts:["A) 50","B) 60","C) 38","D) 53"],ans:"D) 53",exp:"50+3=53!"},
        {q:"Tens in 80?",opts:["A) 6","B) 9","C) 7","D) 8"],ans:"D) 8",exp:"80=8 tens!"},
        {q:"Count by 7s: 7,14,21,___",opts:["A) 26","B) 30","C) 25","D) 28"],ans:"D) 28",exp:"7,14,21,28!"},
        {q:"Between 30 and 40?",opts:["A) 25","B) 45","C) 20","D) 35"],ans:"D) 35",exp:"35 is between 30 and 40!"},
        {q:"5,10,15,20 — next?",opts:["A) 22","B) 30","C) 24","D) 25"],ans:"D) 25",exp:"Count by 5s!"},
        {q:"Count by 9s: 9,18,27,___",opts:["A) 34","B) 38","C) 33","D) 36"],ans:"D) 36",exp:"9,18,27,36!"},
      ],
      hard:[
        {q:"Round 47 to nearest 10.",opts:["A) 40","B) 57","C) 37","D) 50"],ans:"D) 50",exp:"47 rounds to 50!"},
        {q:"6 hundreds+3 tens+2 ones?",opts:["A) 623","B) 643","C) 613","D) 632"],ans:"D) 632",exp:"600+30+2=632!"},
        {q:"Round 83 to nearest 10.",opts:["A) 70","B) 90","C) 85","D) 80"],ans:"D) 80",exp:"83 rounds to 80!"},
        {q:"4 hundreds+7 tens+8?",opts:["A) 447","B) 498","C) 487","D) 478"],ans:"D) 478",exp:"400+70+8=478!"},
        {q:"Count by 11s: 11,22,33,___",opts:["A) 42","B) 46","C) 41","D) 44"],ans:"D) 44",exp:"11,22,33,44!"},
        {q:"7 hundreds+0 tens+5?",opts:["A) 750","B) 507","C) 570","D) 705"],ans:"D) 705",exp:"700+0+5=705!"},
        {q:"Greatest: 345,354,435,453?",opts:["A) 345","B) 354","C) 435","D) 453"],ans:"D) 453",exp:"453 is greatest!"},
        {q:"Count by 12s: 12,24,36,___",opts:["A) 46","B) 50","C) 45","D) 48"],ans:"D) 48",exp:"12,24,36,48!"},
        {q:"Value of 5 in 356?",opts:["A) 5","B) 500","C) 0.5","D) 50"],ans:"D) 50",exp:"5 is in tens place=50!"},
        {q:"Least: 209,290,902,920?",opts:["A) 920","B) 290","C) 902","D) 209"],ans:"D) 209",exp:"209 is smallest!"},
        {q:"Round 126 to nearest 10.",opts:["A) 120","B) 130","C) 100","D) 125"],ans:"B) 130",exp:"126 rounds to 130!"},
        {q:"8 hundreds+5 tens+3?",opts:["A) 835","B) 358","C) 583","D) 853"],ans:"D) 853",exp:"800+50+3=853!"},
        {q:"Count by 25s: 25,50,75,___",opts:["A) 90","B) 125","C) 80","D) 100"],ans:"D) 100",exp:"25,50,75,100!"},
        {q:"Thousands in 4632?",opts:["A) 6","B) 3","C) 2","D) 4"],ans:"D) 4",exp:"4 is in thousands place!"},
        {q:"Round 165 to nearest 10.",opts:["A) 160","B) 175","C) 155","D) 170"],ans:"D) 170",exp:"165 rounds to 170!"},
      ],
    },
    Shapes:{
      easy:[
        {q:"🔺 Sides of triangle?",opts:["A) 2","B) 4","C) 5","D) 3"],ans:"D) 3",exp:"Triangle has 3 sides!"},
        {q:"Corners of square?",opts:["A) 3","B) 5","C) 6","D) 4"],ans:"D) 4",exp:"Square has 4 corners!"},
        {q:"⭕ No corners?",opts:["A) Square","B) Triangle","C) Rectangle","D) Circle"],ans:"D) Circle",exp:"Circle has no corners!"},
        {q:"Sides of rectangle?",opts:["A) 3","B) 5","C) 6","D) 4"],ans:"D) 4",exp:"Rectangle has 4 sides!"},
        {q:"Pentagon sides?",opts:["A) 4","B) 6","C) 3","D) 5"],ans:"D) 5",exp:"Pentagon has 5 sides!"},
        {q:"Hexagon sides?",opts:["A) 5","B) 8","C) 4","D) 6"],ans:"D) 6",exp:"Hexagon has 6 sides!"},
        {q:"📦 Box shape?",opts:["A) Sphere","B) Cylinder","C) Cone","D) Cube"],ans:"D) Cube",exp:"Box = Cube!"},
        {q:"🌐 Ball shape?",opts:["A) Cube","B) Cylinder","C) Cone","D) Sphere"],ans:"D) Sphere",exp:"Ball = Sphere!"},
        {q:"⭐ Star points?",opts:["A) 4","B) 6","C) 8","D) 5"],ans:"D) 5",exp:"Star has 5 points!"},
        {q:"All equal sides?",opts:["A) Rectangle","B) Triangle","C) Circle","D) Square"],ans:"D) Square",exp:"Square has 4 equal sides!"},
        {q:"Stop sign sides?",opts:["A) 6","B) 5","C) 4","D) 8"],ans:"D) 8",exp:"Stop sign = octagon = 8 sides!"},
        {q:"Cube faces?",opts:["A) 4","B) 8","C) 5","D) 6"],ans:"D) 6",exp:"Cube has 6 faces!"},
        {q:"Equilateral triangle?",opts:["A) 2 equal","B) No equal","C) 1 equal","D) 3 equal sides"],ans:"D) 3 equal sides",exp:"All 3 sides equal!"},
        {q:"Cylinder flat faces?",opts:["A) 0","B) 3","C) 1","D) 2"],ans:"D) 2",exp:"Cylinder has 2 flat faces!"},
        {q:"Heptagon sides?",opts:["A) 6","B) 8","C) 5","D) 7"],ans:"D) 7",exp:"Heptagon has 7 sides!"},
      ],
      medium:[
        {q:"Right angle?",opts:["A) 45°","B) 180°","C) 60°","D) 90°"],ans:"D) 90°",exp:"Right angle = 90°!"},
        {q:"Cube edges?",opts:["A) 6","B) 8","C) 10","D) 12"],ans:"D) 12",exp:"Cube has 12 edges!"},
        {q:"Triangle angles sum?",opts:["A) 90°","B) 270°","C) 360°","D) 180°"],ans:"D) 180°",exp:"180°!"},
        {q:"Octagon sides?",opts:["A) 6","B) 7","C) 5","D) 8"],ans:"D) 8",exp:"Octagon has 8 sides!"},
        {q:"Rhombus has?",opts:["A) 4 unequal","B) 3 equal","C) Curved","D) 4 equal sides"],ans:"D) 4 equal sides",exp:"Rhombus = 4 equal sides!"},
        {q:"Rectangular prism faces?",opts:["A) 4","B) 8","C) 5","D) 6"],ans:"D) 6",exp:"6 faces!"},
        {q:"Square lines of symmetry?",opts:["A) 2","B) 6","C) 3","D) 4"],ans:"D) 4",exp:"Square has 4 lines of symmetry!"},
        {q:"Cube vertices?",opts:["A) 6","B) 12","C) 4","D) 8"],ans:"D) 8",exp:"Cube has 8 vertices!"},
        {q:"Parallelogram parallel pairs?",opts:["A) 0","B) 3","C) 1","D) 2"],ans:"D) 2",exp:"2 pairs of parallel sides!"},
        {q:"Pentagon angles sum?",opts:["A) 360°","B) 720°","C) 180°","D) 540°"],ans:"D) 540°",exp:"(5-2)×180°=540°!"},
        {q:"Right triangle has?",opts:["A) 3 equal angles","B) 2 equal sides","C) All acute","D) One 90° angle"],ans:"D) One 90° angle",exp:"Right triangle = one 90° angle!"},
        {q:"Sphere flat faces?",opts:["A) 1","B) 2","C) 3","D) 0"],ans:"D) 0",exp:"Sphere has no flat faces!"},
        {q:"Regular hexagon each angle?",opts:["A) 90°","B) 135°","C) 108°","D) 120°"],ans:"D) 120°",exp:"720°÷6=120°!"},
        {q:"Hexagon angles sum?",opts:["A) 540°","B) 900°","C) 360°","D) 720°"],ans:"D) 720°",exp:"(6-2)×180°=720°!"},
        {q:"Isosceles triangle?",opts:["A) 3 equal","B) No equal","C) 1 equal","D) 2 equal sides"],ans:"D) 2 equal sides",exp:"Isosceles = 2 equal sides!"},
      ],
      hard:[
        {q:"Area of square side 7?",opts:["A) 28","B) 56","C) 14","D) 49"],ans:"D) 49",exp:"7×7=49!"},
        {q:"Perimeter rectangle 8×5?",opts:["A) 13","B) 40","C) 21","D) 26"],ans:"D) 26",exp:"2(8+5)=26!"},
        {q:"Area triangle base 10 height 6?",opts:["A) 60","B) 32","C) 16","D) 30"],ans:"D) 30",exp:"½×10×6=30!"},
        {q:"Volume cube side 3?",opts:["A) 9","B) 18","C) 6","D) 27"],ans:"D) 27",exp:"3³=27!"},
        {q:"Circumference diameter 10? (π≈3.14)",opts:["A) 20","B) 78.5","C) 62.8","D) 31.4"],ans:"D) 31.4",exp:"π×10=31.4!"},
        {q:"Area circle radius 5? (π≈3.14)",opts:["A) 15.7","B) 31.4","C) 78.5","D) 25"],ans:"C) 78.5",exp:"π×25=78.5!"},
        {q:"Surface area cube side 4?",opts:["A) 64","B) 80","C) 48","D) 96"],ans:"D) 96",exp:"6×16=96!"},
        {q:"Octagon each angle?",opts:["A) 120°","B) 150°","C) 108°","D) 135°"],ans:"D) 135°",exp:"(8-2)×180÷8=135°!"},
        {q:"Perimeter equilateral side 9?",opts:["A) 18","B) 36","C) 9","D) 27"],ans:"D) 27",exp:"3×9=27!"},
        {q:"Hypotenuse legs 6,8?",opts:["A) 12","B) 14","C) 8","D) 10"],ans:"D) 10",exp:"6²+8²=100,√100=10!"},
        {q:"Volume prism 5×4×3?",opts:["A) 47","B) 94","C) 36","D) 60"],ans:"D) 60",exp:"5×4×3=60!"},
        {q:"Decagon sides?",opts:["A) 9","B) 12","C) 8","D) 10"],ans:"D) 10",exp:"Decagon=10 sides!"},
        {q:"Diagonal square side 6? (√2≈1.41)",opts:["A) 6","B) 12","C) 10","D) 8.49"],ans:"D) 8.49",exp:"6√2≈8.49!"},
        {q:"Trapezoid area sides 6&10 height 4?",opts:["A) 24","B) 64","C) 16","D) 32"],ans:"D) 32",exp:"½(6+10)×4=32!"},
        {q:"Hypotenuse legs 5,12?",opts:["A) 11","B) 17","C) 15","D) 13"],ans:"D) 13",exp:"5²+12²=169,√169=13!"},
      ],
    },
  },
  "3-5":{
    Multiplication:{
      easy:[
        {q:"3 × 4 = ?",opts:["A) 10","B) 14","C) 8","D) 12"],ans:"D) 12",exp:"3×4=12!"},
        {q:"5 × 5 = ?",opts:["A) 20","B) 30","C) 10","D) 25"],ans:"D) 25",exp:"5×5=25!"},
        {q:"6 × 2 = ?",opts:["A) 8","B) 14","C) 10","D) 12"],ans:"D) 12",exp:"6×2=12!"},
        {q:"4 × 4 = ?",opts:["A) 12","B) 20","C) 8","D) 16"],ans:"D) 16",exp:"4×4=16!"},
        {q:"7 × 2 = ?",opts:["A) 12","B) 16","C) 9","D) 14"],ans:"D) 14",exp:"7×2=14!"},
        {q:"3 × 6 = ?",opts:["A) 15","B) 21","C) 12","D) 18"],ans:"D) 18",exp:"3×6=18!"},
        {q:"8 × 2 = ?",opts:["A) 14","B) 18","C) 12","D) 16"],ans:"D) 16",exp:"8×2=16!"},
        {q:"5 × 4 = ?",opts:["A) 16","B) 24","C) 15","D) 20"],ans:"D) 20",exp:"5×4=20!"},
        {q:"2 × 9 = ?",opts:["A) 16","B) 20","C) 14","D) 18"],ans:"D) 18",exp:"2×9=18!"},
        {q:"6 × 3 = ?",opts:["A) 15","B) 21","C) 12","D) 18"],ans:"D) 18",exp:"6×3=18!"},
        {q:"4 × 5 = ?",opts:["A) 16","B) 24","C) 15","D) 20"],ans:"D) 20",exp:"4×5=20!"},
        {q:"7 × 3 = ?",opts:["A) 18","B) 24","C) 17","D) 21"],ans:"D) 21",exp:"7×3=21!"},
        {q:"9 × 2 = ?",opts:["A) 16","B) 20","C) 14","D) 18"],ans:"D) 18",exp:"9×2=18!"},
        {q:"8 × 3 = ?",opts:["A) 20","B) 28","C) 18","D) 24"],ans:"D) 24",exp:"8×3=24!"},
        {q:"🍕 2 pizzas × 6 slices = ?",opts:["A) 8","B) 14","C) 10","D) 12"],ans:"D) 12",exp:"2×6=12!"},
      ],
      medium:[
        {q:"7 × 8 = ?",opts:["A) 54","B) 58","C) 52","D) 56"],ans:"D) 56",exp:"7×8=56!"},
        {q:"9 × 6 = ?",opts:["A) 52","B) 56","C) 50","D) 54"],ans:"D) 54",exp:"9×6=54!"},
        {q:"7 × 7 = ?",opts:["A) 42","B) 56","C) 63","D) 49"],ans:"D) 49",exp:"7×7=49!"},
        {q:"8 × 9 = ?",opts:["A) 70","B) 74","C) 68","D) 72"],ans:"D) 72",exp:"8×9=72!"},
        {q:"6 × 9 = ?",opts:["A) 52","B) 56","C) 50","D) 54"],ans:"D) 54",exp:"6×9=54!"},
        {q:"8 × 8 = ?",opts:["A) 56","B) 72","C) 48","D) 64"],ans:"D) 64",exp:"8×8=64!"},
        {q:"9 × 9 = ?",opts:["A) 72","B) 90","C) 63","D) 81"],ans:"D) 81",exp:"9×9=81!"},
        {q:"6 × 7 = ?",opts:["A) 36","B) 48","C) 35","D) 42"],ans:"D) 42",exp:"6×7=42!"},
        {q:"8 × 7 = ?",opts:["A) 48","B) 64","C) 49","D) 56"],ans:"D) 56",exp:"8×7=56!"},
        {q:"9 × 7 = ?",opts:["A) 56","B) 72","C) 54","D) 63"],ans:"D) 63",exp:"9×7=63!"},
        {q:"11 × 6 = ?",opts:["A) 60","B) 72","C) 55","D) 66"],ans:"D) 66",exp:"11×6=66!"},
        {q:"12 × 5 = ?",opts:["A) 55","B) 65","C) 50","D) 60"],ans:"D) 60",exp:"12×5=60!"},
        {q:"11 × 8 = ?",opts:["A) 80","B) 96","C) 76","D) 88"],ans:"D) 88",exp:"11×8=88!"},
        {q:"12 × 9 = ?",opts:["A) 96","B) 120","C) 99","D) 108"],ans:"D) 108",exp:"12×9=108!"},
        {q:"11 × 11 = ?",opts:["A) 110","B) 132","C) 100","D) 121"],ans:"D) 121",exp:"11×11=121!"},
      ],
      hard:[
        {q:"23 × 14 = ?",opts:["A) 318","B) 326","C) 310","D) 322"],ans:"D) 322",exp:"23×14=322!"},
        {q:"36 × 12 = ?",opts:["A) 430","B) 434","C) 428","D) 432"],ans:"D) 432",exp:"36×12=432!"},
        {q:"27 × 15 = ?",opts:["A) 403","B) 407","C) 401","D) 405"],ans:"D) 405",exp:"27×15=405!"},
        {q:"45 × 18 = ?",opts:["A) 808","B) 812","C) 806","D) 810"],ans:"D) 810",exp:"45×18=810!"},
        {q:"48 × 13 = ?",opts:["A) 622","B) 626","C) 620","D) 624"],ans:"D) 624",exp:"48×13=624!"},
        {q:"32 × 24 = ?",opts:["A) 766","B) 770","C) 764","D) 768"],ans:"D) 768",exp:"32×24=768!"},
        {q:"56 × 11 = ?",opts:["A) 614","B) 618","C) 612","D) 616"],ans:"D) 616",exp:"56×11=616!"},
        {q:"43 × 21 = ?",opts:["A) 901","B) 905","C) 899","D) 903"],ans:"D) 903",exp:"43×21=903!"},
        {q:"67 × 13 = ?",opts:["A) 869","B) 873","C) 867","D) 871"],ans:"D) 871",exp:"67×13=871!"},
        {q:"75 × 12 = ?",opts:["A) 898","B) 902","C) 896","D) 900"],ans:"D) 900",exp:"75×12=900!"},
        {q:"84 × 11 = ?",opts:["A) 922","B) 926","C) 920","D) 924"],ans:"D) 924",exp:"84×11=924!"},
        {q:"39 × 26 = ?",opts:["A) 1012","B) 1016","C) 1010","D) 1014"],ans:"D) 1014",exp:"39×26=1014!"},
        {q:"52 × 19 = ?",opts:["A) 986","B) 990","C) 984","D) 988"],ans:"D) 988",exp:"52×19=988!"},
        {q:"63 × 14 = ?",opts:["A) 880","B) 884","C) 878","D) 882"],ans:"D) 882",exp:"63×14=882!"},
        {q:"77 × 13 = ?",opts:["A) 999","B) 1003","C) 997","D) 1001"],ans:"D) 1001",exp:"77×13=1001!"},
      ],
    },
    Division:{
      easy:[
        {q:"10 ÷ 2 = ?",opts:["A) 4","B) 6","C) 3","D) 5"],ans:"D) 5",exp:"10÷2=5!"},
        {q:"12 ÷ 4 = ?",opts:["A) 2","B) 4","C) 5","D) 3"],ans:"D) 3",exp:"12÷4=3!"},
        {q:"15 ÷ 3 = ?",opts:["A) 4","B) 6","C) 3","D) 5"],ans:"D) 5",exp:"15÷3=5!"},
        {q:"18 ÷ 6 = ?",opts:["A) 2","B) 4","C) 5","D) 3"],ans:"D) 3",exp:"18÷6=3!"},
        {q:"16 ÷ 4 = ?",opts:["A) 3","B) 5","C) 2","D) 4"],ans:"D) 4",exp:"16÷4=4!"},
        {q:"20 ÷ 5 = ?",opts:["A) 3","B) 5","C) 2","D) 4"],ans:"D) 4",exp:"20÷5=4!"},
        {q:"28 ÷ 7 = ?",opts:["A) 3","B) 5","C) 2","D) 4"],ans:"D) 4",exp:"28÷7=4!"},
        {q:"30 ÷ 6 = ?",opts:["A) 4","B) 6","C) 3","D) 5"],ans:"D) 5",exp:"30÷6=5!"},
        {q:"35 ÷ 7 = ?",opts:["A) 4","B) 6","C) 3","D) 5"],ans:"D) 5",exp:"35÷7=5!"},
        {q:"40 ÷ 8 = ?",opts:["A) 4","B) 6","C) 3","D) 5"],ans:"D) 5",exp:"40÷8=5!"},
        {q:"25 ÷ 5 = ?",opts:["A) 4","B) 6","C) 3","D) 5"],ans:"D) 5",exp:"25÷5=5!"},
        {q:"45 ÷ 9 = ?",opts:["A) 4","B) 6","C) 3","D) 5"],ans:"D) 5",exp:"45÷9=5!"},
        {q:"24 ÷ 8 = ?",opts:["A) 2","B) 4","C) 5","D) 3"],ans:"D) 3",exp:"24÷8=3!"},
        {q:"32 ÷ 8 = ?",opts:["A) 3","B) 5","C) 2","D) 4"],ans:"D) 4",exp:"32÷8=4!"},
        {q:"🍎 20 apples ÷ 4 = ?",opts:["A) 4","B) 6","C) 8","D) 5"],ans:"D) 5",exp:"20÷4=5!"},
      ],
      medium:[
        {q:"36 ÷ 9 = ?",opts:["A) 3","B) 5","C) 6","D) 4"],ans:"D) 4",exp:"36÷9=4!"},
        {q:"48 ÷ 6 = ?",opts:["A) 6","B) 9","C) 7","D) 8"],ans:"D) 8",exp:"48÷6=8!"},
        {q:"56 ÷ 7 = ?",opts:["A) 6","B) 9","C) 7","D) 8"],ans:"D) 8",exp:"56÷7=8!"},
        {q:"45 ÷ 5 = ?",opts:["A) 8","B) 10","C) 7","D) 9"],ans:"D) 9",exp:"45÷5=9!"},
        {q:"72 ÷ 8 = ?",opts:["A) 8","B) 10","C) 7","D) 9"],ans:"D) 9",exp:"72÷8=9!"},
        {q:"63 ÷ 7 = ?",opts:["A) 8","B) 10","C) 7","D) 9"],ans:"D) 9",exp:"63÷7=9!"},
        {q:"81 ÷ 9 = ?",opts:["A) 8","B) 10","C) 7","D) 9"],ans:"D) 9",exp:"81÷9=9!"},
        {q:"64 ÷ 8 = ?",opts:["A) 6","B) 9","C) 7","D) 8"],ans:"D) 8",exp:"64÷8=8!"},
        {q:"42 ÷ 6 = ?",opts:["A) 6","B) 8","C) 5","D) 7"],ans:"D) 7",exp:"42÷6=7!"},
        {q:"54 ÷ 9 = ?",opts:["A) 5","B) 7","C) 4","D) 6"],ans:"D) 6",exp:"54÷9=6!"},
        {q:"100 ÷ 10 = ?",opts:["A) 5","B) 20","C) 100","D) 10"],ans:"D) 10",exp:"100÷10=10!"},
        {q:"77 ÷ 7 = ?",opts:["A) 9","B) 12","C) 8","D) 11"],ans:"D) 11",exp:"77÷7=11!"},
        {q:"88 ÷ 8 = ?",opts:["A) 9","B) 12","C) 8","D) 11"],ans:"D) 11",exp:"88÷8=11!"},
        {q:"60 ÷ 5 = ?",opts:["A) 10","B) 14","C) 9","D) 12"],ans:"D) 12",exp:"60÷5=12!"},
        {q:"99 ÷ 9 = ?",opts:["A) 9","B) 12","C) 8","D) 11"],ans:"D) 11",exp:"99÷9=11!"},
      ],
      hard:[
        {q:"144 ÷ 12 = ?",opts:["A) 10","B) 14","C) 11","D) 12"],ans:"D) 12",exp:"144÷12=12!"},
        {q:"156 ÷ 13 = ?",opts:["A) 10","B) 14","C) 11","D) 12"],ans:"D) 12",exp:"156÷13=12!"},
        {q:"180 ÷ 15 = ?",opts:["A) 10","B) 14","C) 11","D) 12"],ans:"D) 12",exp:"180÷15=12!"},
        {q:"225 ÷ 15 = ?",opts:["A) 12","B) 18","C) 14","D) 15"],ans:"D) 15",exp:"225÷15=15!"},
        {q:"168 ÷ 14 = ?",opts:["A) 10","B) 14","C) 11","D) 12"],ans:"D) 12",exp:"168÷14=12!"},
        {q:"196 ÷ 14 = ?",opts:["A) 12","B) 16","C) 13","D) 14"],ans:"D) 14",exp:"196÷14=14!"},
        {q:"256 ÷ 16 = ?",opts:["A) 14","B) 18","C) 15","D) 16"],ans:"D) 16",exp:"256÷16=16!"},
        {q:"324 ÷ 18 = ?",opts:["A) 16","B) 20","C) 17","D) 18"],ans:"D) 18",exp:"324÷18=18!"},
        {q:"270 ÷ 15 = ?",opts:["A) 16","B) 20","C) 17","D) 18"],ans:"D) 18",exp:"270÷15=18!"},
        {q:"252 ÷ 14 = ?",opts:["A) 16","B) 20","C) 17","D) 18"],ans:"D) 18",exp:"252÷14=18!"},
        {q:"285 ÷ 15 = ?",opts:["A) 17","B) 21","C) 18","D) 19"],ans:"D) 19",exp:"285÷15=19!"},
        {q:"380 ÷ 20 = ?",opts:["A) 17","B) 21","C) 18","D) 19"],ans:"D) 19",exp:"380÷20=19!"},
        {q:"400 ÷ 16 = ?",opts:["A) 22","B) 28","C) 24","D) 25"],ans:"D) 25",exp:"400÷16=25!"},
        {q:"336 ÷ 16 = ?",opts:["A) 19","B) 23","C) 20","D) 21"],ans:"D) 21",exp:"336÷16=21!"},
        {q:"432 ÷ 18 = ?",opts:["A) 22","B) 26","C) 23","D) 24"],ans:"D) 24",exp:"432÷18=24!"},
      ],
    },
    Fractions:{
      easy:[
        {q:"🍕 1 out of 4 slices = ?",opts:["A) 1/2","B) 2/4","C) 1/3","D) 1/4"],ans:"D) 1/4",exp:"1/4!"},
        {q:"Bigger: 1/2 or 1/4?",opts:["A) 1/4","B) Equal","C) Cannot say","D) 1/2"],ans:"D) 1/2",exp:"1/2 is bigger!"},
        {q:"1/2 of 10?",opts:["A) 2","B) 6","C) 4","D) 5"],ans:"D) 5",exp:"10÷2=5!"},
        {q:"1/2 + 1/2 = ?",opts:["A) 1/4","B) 2/4","C) 1/2","D) 1"],ans:"D) 1",exp:"Two halves=1!"},
        {q:"1/4 + 1/4 = ?",opts:["A) 1/8","B) 2/8","C) 1/4","D) 2/4"],ans:"D) 2/4",exp:"1/4+1/4=2/4!"},
        {q:"1/3 of 9?",opts:["A) 2","B) 4","C) 5","D) 3"],ans:"D) 3",exp:"9÷3=3!"},
        {q:"Smallest: 1/2,1/3,1/4?",opts:["A) 1/2","B) 1/3","C) 1/2","D) 1/4"],ans:"D) 1/4",exp:"Bigger denominator=smaller!"},
        {q:"1/4 of 20?",opts:["A) 4","B) 8","C) 3","D) 5"],ans:"D) 5",exp:"20÷4=5!"},
        {q:"3/3 = ?",opts:["A) 3","B) 1/3","C) 0","D) 1"],ans:"D) 1",exp:"3/3=1 whole!"},
        {q:"1 day of a week?",opts:["A) 1/5","B) 1/6","C) 1/8","D) 1/7"],ans:"D) 1/7",exp:"7 days→1/7!"},
        {q:"Equals 1/2?",opts:["A) 1/4","B) 3/4","C) 1/3","D) 2/4"],ans:"D) 2/4",exp:"2/4=1/2!"},
        {q:"Greater than 1/2?",opts:["A) 1/3","B) 1/4","C) 1/6","D) 3/4"],ans:"D) 3/4",exp:"3/4>1/2!"},
        {q:"1/2 of 8?",opts:["A) 2","B) 6","C) 3","D) 4"],ans:"D) 4",exp:"8÷2=4!"},
        {q:"Fraction of 6 is 3?",opts:["A) 1/3","B) 1/6","C) 2/3","D) 1/2"],ans:"D) 1/2",exp:"3/6=1/2!"},
        {q:"3/4 means?",opts:["A) 4 of 3","B) 7 parts","C) 3 wholes","D) 3 out of 4"],ans:"D) 3 out of 4",exp:"Numerator/denominator!"},
      ],
      medium:[
        {q:"3/4 + 1/4 = ?",opts:["A) 3/8","B) 4/8","C) 3/4","D) 1"],ans:"D) 1",exp:"4/4=1!"},
        {q:"3/4 of 20?",opts:["A) 10","B) 18","C) 12","D) 15"],ans:"D) 15",exp:"20÷4×3=15!"},
        {q:"5/8 of 24?",opts:["A) 12","B) 18","C) 10","D) 15"],ans:"D) 15",exp:"24÷8×5=15!"},
        {q:"2/3 + 1/3 = ?",opts:["A) 2/6","B) 3/6","C) 2/3","D) 1"],ans:"D) 1",exp:"3/3=1!"},
        {q:"Simplify 6/8.",opts:["A) 2/3","B) 4/6","C) 1/2","D) 3/4"],ans:"D) 3/4",exp:"÷2=3/4!"},
        {q:"7/8 - 3/8 = ?",opts:["A) 3/8","B) 5/8","C) 2/8","D) 4/8"],ans:"D) 4/8",exp:"4/8=1/2!"},
        {q:"3/5 of 25?",opts:["A) 10","B) 18","C) 12","D) 15"],ans:"D) 15",exp:"25÷5×3=15!"},
        {q:"2/5 of 30?",opts:["A) 10","B) 16","C) 8","D) 12"],ans:"D) 12",exp:"30÷5×2=12!"},
        {q:"Simplify 10/15.",opts:["A) 1/2","B) 3/4","C) 1/3","D) 2/3"],ans:"D) 2/3",exp:"÷5=2/3!"},
        {q:"4/5 + 1/5 = ?",opts:["A) 4/5","B) 1","C) 5/10","D) 6/5"],ans:"B) 1",exp:"5/5=1!"},
        {q:"3/4 of 16?",opts:["A) 10","B) 14","C) 8","D) 12"],ans:"D) 12",exp:"16÷4×3=12!"},
        {q:"5/6 - 2/6 = ?",opts:["A) 2/6","B) 4/6","C) 1/2","D) 3/6"],ans:"D) 3/6",exp:"3/6=1/2!"},
        {q:"Equals 3/4?",opts:["A) 6/10","B) 9/16","C) 4/6","D) 6/8"],ans:"D) 6/8",exp:"6/8=3/4!"},
        {q:"Order least to greatest: 1/2,1/3,3/4",opts:["A) 3/4,1/2,1/3","B) 1/2,1/3,3/4","C) 3/4,1/3,1/2","D) 1/3,1/2,3/4"],ans:"D) 1/3,1/2,3/4",exp:"1/3<1/2<3/4!"},
        {q:"Smallest: 1/2,1/3,1/6?",opts:["A) 1/2","B) 1/3","C) 1/2","D) 1/6"],ans:"D) 1/6",exp:"Larger denom=smaller!"},
      ],
      hard:[
        {q:"3/5 + 2/3 = ?",opts:["A) 5/8","B) 5/15","C) 1/2","D) 19/15"],ans:"D) 19/15",exp:"LCD=15: 9/15+10/15=19/15!"},
        {q:"4/5 ÷ 2/3 = ?",opts:["A) 8/15","B) 6/10","C) 1/2","D) 6/5"],ans:"D) 6/5",exp:"4/5×3/2=6/5!"},
        {q:"2/3 × 3/4 = ?",opts:["A) 5/7","B) 6/7","C) 5/12","D) 1/2"],ans:"D) 1/2",exp:"6/12=1/2!"},
        {q:"5/6 - 1/4 = ?",opts:["A) 4/2","B) 4/10","C) 17/24","D) 7/12"],ans:"D) 7/12",exp:"LCD=12: 10/12-3/12=7/12!"},
        {q:"5/6 of 48?",opts:["A) 36","B) 42","C) 38","D) 40"],ans:"D) 40",exp:"48÷6×5=40!"},
        {q:"3/7 + 2/5 = ?",opts:["A) 5/12","B) 5/35","C) 15/35","D) 29/35"],ans:"D) 29/35",exp:"LCD=35: 15/35+14/35=29/35!"},
        {q:"5/8 × 4/3 = ?",opts:["A) 20/11","B) 9/11","C) 20/24","D) 5/6"],ans:"D) 5/6",exp:"20/24=5/6!"},
        {q:"Fraction of 36 is 27?",opts:["A) 2/3","B) 3/5","C) 5/6","D) 3/4"],ans:"D) 3/4",exp:"27/36=3/4!"},
        {q:"3/4 ÷ 1/2 = ?",opts:["A) 3/8","B) 1/2","C) 3/2","D) 6/4"],ans:"C) 3/2",exp:"3/4×2=3/2!"},
        {q:"7/4 as mixed number?",opts:["A) 2 1/4","B) 1 2/4","C) 1 1/4","D) 1 3/4"],ans:"D) 1 3/4",exp:"7÷4=1 r3=1 3/4!"},
        {q:"2 1/3 + 1 2/3 = ?",opts:["A) 3","B) 4 1/3","C) 3 1/3","D) 4"],ans:"D) 4",exp:"2+1=3, 1/3+2/3=1, total=4!"},
        {q:"Equals 0.6?",opts:["A) 1/6","B) 2/5","C) 3/6","D) 3/5"],ans:"D) 3/5",exp:"3/5=0.6!"},
        {q:"5/9 × 3/4 = ?",opts:["A) 8/13","B) 15/36","C) 5/12","D) 20/36"],ans:"C) 5/12",exp:"15/36=5/12!"},
        {q:"Greatest: 2/3,3/4,5/6?",opts:["A) 2/3","B) 3/4","C) Equal","D) 5/6"],ans:"D) 5/6",exp:"5/6>3/4>2/3!"},
        {q:"9/4 as mixed number?",opts:["A) 2 1/2","B) 2 3/4","C) 1 3/4","D) 2 1/4"],ans:"D) 2 1/4",exp:"9÷4=2 r1=2 1/4!"},
      ],
    },
    "Word Problems":{
      easy:[
        {q:"🛒 Have $10, toy $6. Change?",opts:["A) $3","B) $5","C) $2","D) $4"],ans:"D) $4",exp:"$10-$6=$4!"},
        {q:"🐄 5 cows + 3 horses = ?",opts:["A) 6","B) 9","C) 7","D) 8"],ans:"D) 8",exp:"5+3=8!"},
        {q:"📚 5 pages/day × 4 days = ?",opts:["A) 9","B) 25","C) 15","D) 20"],ans:"D) 20",exp:"5×4=20!"},
        {q:"🍰 8 slices, 3 eaten. Left?",opts:["A) 4","B) 6","C) 3","D) 5"],ans:"D) 5",exp:"8-3=5!"},
        {q:"🎈 12 ÷ 4 friends = ?",opts:["A) 2","B) 4","C) 5","D) 3"],ans:"D) 3",exp:"12÷4=3!"},
        {q:"💰 $5/week × 6 weeks = ?",opts:["A) $20","B) $35","C) $25","D) $30"],ans:"D) $30",exp:"5×6=$30!"},
        {q:"🍎 24 apples, 8 eaten. Left?",opts:["A) 14","B) 18","C) 13","D) 16"],ans:"D) 16",exp:"24-8=16!"},
        {q:"🏃 3 km/day × 5 days = ?",opts:["A) 12","B) 20","C) 10","D) 15"],ans:"D) 15",exp:"3×5=15 km!"},
        {q:"🎒 6 crayons × 4 boxes = ?",opts:["A) 20","B) 28","C) 18","D) 24"],ans:"D) 24",exp:"6×4=24!"},
        {q:"🌟 5 teams × 6 players = ?",opts:["A) 25","B) 35","C) 20","D) 30"],ans:"D) 30",exp:"5×6=30!"},
        {q:"🍕 36 ÷ 9 people = ?",opts:["A) 3","B) 5","C) 7","D) 4"],ans:"D) 4",exp:"36÷9=4!"},
        {q:"💵 Pen $2 + ruler $3 = ?",opts:["A) $4","B) $6","C) $7","D) $5"],ans:"D) $5",exp:"$2+$3=$5!"},
        {q:"🚂 60 km/h × 2 hours = ?",opts:["A) 100","B) 140","C) 80","D) 120"],ans:"D) 120",exp:"60×2=120 km!"},
        {q:"🐟 30 fish, 15 away. Left?",opts:["A) 10","B) 20","C) 45","D) 15"],ans:"D) 15",exp:"30-15=15!"},
        {q:"🎪 25 × 7 rows = ?",opts:["A) 32","B) 200","C) 32","D) 175"],ans:"D) 175",exp:"25×7=175!"},
      ],
      medium:[
        {q:"🛒 $10 - $6.50 = ?",opts:["A) $4.00","B) $3.00","C) $4.50","D) $3.50"],ans:"D) $3.50",exp:"$10-$6.50=$3.50!"},
        {q:"📚 15 pages × 7 days = ?",opts:["A) 90","B) 120","C) 75","D) 105"],ans:"D) 105",exp:"15×7=105!"},
        {q:"🎒 4.5 + 3.2 kg = ?",opts:["A) 7.3","B) 8.0","C) 7.9","D) 7.7"],ans:"D) 7.7",exp:"4.5+3.2=7.7!"},
        {q:"🏃 3 laps × 400m = ?",opts:["A) 1000m","B) 1400m","C) 1100m","D) 1200m"],ans:"D) 1200m",exp:"3×400=1200m!"},
        {q:"🍎 3 × 24 apples = ?",opts:["A) 60","B) 80","C) 48","D) 72"],ans:"D) 72",exp:"3×24=72!"},
        {q:"💰 $48 ÷ 6 people = ?",opts:["A) $6","B) $9","C) $7","D) $8"],ans:"D) $8",exp:"$48÷6=$8!"},
        {q:"📐 Square side 5m. Area?",opts:["A) 20m²","B) 30m²","C) 10m²","D) 25m²"],ans:"D) 25m²",exp:"5×5=25m²!"},
        {q:"🌟 24 ÷ 3 groups = ?",opts:["A) 6","B) 9","C) 7","D) 8"],ans:"D) 8",exp:"24÷3=8!"},
        {q:"🎪 $12.50 × 4 tickets = ?",opts:["A) $48","B) $54","C) $46","D) $50"],ans:"D) $50",exp:"$12.50×4=$50!"},
        {q:"🚂 80 km/h × 2.5 hours = ?",opts:["A) 160","B) 220","C) 82.5","D) 200"],ans:"D) 200",exp:"80×2.5=200 km!"},
        {q:"🍕 $8.50 × 3 pizzas = ?",opts:["A) $24","B) $27","C) $11.50","D) $25.50"],ans:"D) $25.50",exp:"$8.50×3=$25.50!"},
        {q:"🏊 25m × 8 laps = ?",opts:["A) 150m","B) 250m","C) 33m","D) 200m"],ans:"D) 200m",exp:"25×8=200m!"},
        {q:"📏 Rectangle 12m+7m perimeter?",opts:["A) 19m","B) 84m","C) 19m","D) 38m"],ans:"D) 38m",exp:"2(12+7)=38m!"},
        {q:"🎯 56 ÷ 8 teams = ?",opts:["A) 6","B) 8","C) 5","D) 7"],ans:"D) 7",exp:"56÷8=7!"},
        {q:"💵 $67.50 ÷ 3 friends = ?",opts:["A) $21.50","B) $23.50","C) $20.50","D) $22.50"],ans:"D) $22.50",exp:"$67.50÷3=$22.50!"},
      ],
      hard:[
        {q:"🚀 315 km at 90 km/h = ?",opts:["A) 3h","B) 4h","C) 2.5h","D) 3.5h"],ans:"D) 3.5h",exp:"315÷90=3.5h!"},
        {q:"💰 +25% on $80 = ?",opts:["A) $95","B) $115","C) $105","D) $100"],ans:"D) $100",exp:"$80×1.25=$100!"},
        {q:"🍎 450 apples, 1/3 picked. Left?",opts:["A) 150","B) 350","C) 200","D) 300"],ans:"D) 300",exp:"450-150=300!"},
        {q:"📚 240 pages, read 3/8. Left?",opts:["A) 90","B) 160","C) 130","D) 150"],ans:"D) 150",exp:"240-90=150!"},
        {q:"🌟 Perimeter 54cm, length 16cm. Width?",opts:["A) 9cm","B) 13cm","C) 10cm","D) 11cm"],ans:"D) 11cm",exp:"2(16+w)=54→w=11!"},
        {q:"🎪 30% off $250 = ?",opts:["A) $180","B) $200","C) $170","D) $175"],ans:"D) $175",exp:"$250×0.70=$175!"},
        {q:"💵 SP $126 at 40% profit. CP?",opts:["A) $80","B) $95","C) $75","D) $90"],ans:"D) $90",exp:"$126÷1.4=$90!"},
        {q:"🍕 5 batches × 24 cookies ÷ 3 = left?",opts:["A) 30","B) 50","C) 25","D) 40"],ans:"D) 40",exp:"120 total, gave 80, left 40!"},
        {q:"📐 Triangle base 14 height 9. Area?",opts:["A) 63cm²","B) 126cm²","C) 46cm²","D) 23cm²"],ans:"A) 63cm²",exp:"½×14×9=63cm²!"},
        {q:"🌈 $8.50/h × 6.5 hours = ?",opts:["A) $54.25","B) $58.25","C) $52.75","D) $55.25"],ans:"D) $55.25",exp:"$8.50×6.5=$55.25!"},
        {q:"🎯 Fill 15L/min, drain 9L/min × 8min = ?",opts:["A) 40L","B) 56L","C) 36L","D) 48L"],ans:"D) 48L",exp:"Net=6L/min×8=48L!"},
        {q:"🚀 2/5 of 75km done. Left?",opts:["A) 30km","B) 55km","C) 25km","D) 45km"],ans:"D) 45km",exp:"75-30=45km!"},
        {q:"🌟 Two trains 360km apart at 70+50 km/h. Meet in?",opts:["A) 2.5h","B) 4h","C) 3h","D) 5h"],ans:"C) 3h",exp:"360÷120=3h!"},
        {q:"💰 $500 at 10% compound 2 years = ?",opts:["A) $600","B) $610","C) $605","D) $550"],ans:"C) $605",exp:"$500×1.21=$605!"},
        {q:"🏃 5.4 km in 36 min. Speed?",opts:["A) 0.12","B) 0.18","C) 0.10","D) 0.15"],ans:"D) 0.15",exp:"5.4÷36=0.15 km/min!"},
      ],
    },
  },
  "6-8":{
    Algebra:{
      easy:[
        {q:"x + 5 = 12. Find x.",opts:["A) 5","B) 8","C) 6","D) 7"],ans:"D) 7",exp:"x=12-5=7!"},
        {q:"3x = 21. Find x.",opts:["A) 6","B) 8","C) 9","D) 7"],ans:"D) 7",exp:"x=21÷3=7!"},
        {q:"4x + 3x = ?",opts:["A) 12x","B) 4x","C) 3x","D) 7x"],ans:"D) 7x",exp:"4x+3x=7x!"},
        {q:"y = x+3, x=5. Find y.",opts:["A) 5","B) 3","C) 15","D) 8"],ans:"D) 8",exp:"y=5+3=8!"},
        {q:"x - 4 = 10. Find x.",opts:["A) 6","B) 40","C) 4","D) 14"],ans:"D) 14",exp:"x=10+4=14!"},
        {q:"2³ = ?",opts:["A) 6","B) 9","C) 16","D) 8"],ans:"D) 8",exp:"2³=8!"},
        {q:"5x when x=6?",opts:["A) 11","B) 36","C) 1","D) 30"],ans:"D) 30",exp:"5×6=30!"},
        {q:"2x = 18. Find x.",opts:["A) 16","B) 36","C) 20","D) 9"],ans:"D) 9",exp:"x=18÷2=9!"},
        {q:"10y - 4y = ?",opts:["A) 40y","B) 14y","C) 4y","D) 6y"],ans:"D) 6y",exp:"10y-4y=6y!"},
        {q:"4a+2 when a=3?",opts:["A) 9","B) 16","C) 24","D) 14"],ans:"D) 14",exp:"4(3)+2=14!"},
        {q:"x + 8 = 20. Find x.",opts:["A) 10","B) 14","C) 28","D) 12"],ans:"D) 12",exp:"x=20-8=12!"},
        {q:"6m + 2m - 3m = ?",opts:["A) 11m","B) 1m","C) 9m","D) 5m"],ans:"D) 5m",exp:"6+2-3=5m!"},
        {q:"y=2x-1, x=4. Find y.",opts:["A) 5","B) 9","C) 8","D) 7"],ans:"D) 7",exp:"y=2(4)-1=7!"},
        {q:"x/3 = 9. Find x.",opts:["A) 3","B) 6","C) 12","D) 27"],ans:"D) 27",exp:"x=9×3=27!"},
        {q:"5x = 45. Find x.",opts:["A) 7","B) 10","C) 8","D) 9"],ans:"D) 9",exp:"x=45÷5=9!"},
      ],
      medium:[
        {q:"2x - 3 = 11. Find x.",opts:["A) 5","B) 8","C) 6","D) 7"],ans:"D) 7",exp:"2x=14,x=7!"},
        {q:"Expand: 3(x+4)",opts:["A) 3x+4","B) x+12","C) 7x","D) 3x+12"],ans:"D) 3x+12",exp:"3x+12!"},
        {q:"5x+3=28. Find x.",opts:["A) 4","B) 6","C) 3","D) 5"],ans:"D) 5",exp:"5x=25,x=5!"},
        {q:"x/4+2=7. Find x.",opts:["A) 16","B) 24","C) 12","D) 20"],ans:"D) 20",exp:"x/4=5,x=20!"},
        {q:"2(x-3)=10. Find x.",opts:["A) 5","B) 3","C) 7","D) 8"],ans:"D) 8",exp:"2x-6=10,x=8!"},
        {q:"Factorise: 6x+9",opts:["A) 6(x+9)","B) 2(3x+4)","C) 9(x+1)","D) 3(2x+3)"],ans:"D) 3(2x+3)",exp:"HCF=3!"},
        {q:"4x-7=21. Find x.",opts:["A) 6","B) 8","C) 5","D) 7"],ans:"D) 7",exp:"4x=28,x=7!"},
        {q:"2(3x-1)+4x = ?",opts:["A) 6x-2","B) 10x+2","C) 6x+4","D) 10x-2"],ans:"D) 10x-2",exp:"6x-2+4x=10x-2!"},
        {q:"3x+5=x+13. Find x.",opts:["A) 3","B) 5","C) 2","D) 4"],ans:"D) 4",exp:"2x=8,x=4!"},
        {q:"4(x+2)=28. Find x.",opts:["A) 3","B) 7","C) 4","D) 5"],ans:"D) 5",exp:"x+2=7,x=5!"},
        {q:"Expand: (x+3)(x+2)",opts:["A) x²+5x+5","B) x²+6x+6","C) x²+5x+6","D) x²+6x+5"],ans:"C) x²+5x+6",exp:"x²+5x+6!"},
        {q:"5-2x=-3. Find x.",opts:["A) 1","B) 5","C) 3","D) 4"],ans:"D) 4",exp:"-2x=-8,x=4!"},
        {q:"3x²+2x²-x² = ?",opts:["A) 6x²","B) 4x","C) 3x²","D) 4x²"],ans:"D) 4x²",exp:"(3+2-1)x²=4x²!"},
        {q:"2x+y=10, y=4. Find x.",opts:["A) 2","B) 4","C) 6","D) 3"],ans:"D) 3",exp:"2x+4=10,x=3!"},
        {q:"7x-2=5x+8. Find x.",opts:["A) 3","B) 7","C) 4","D) 5"],ans:"D) 5",exp:"2x=10,x=5!"},
      ],
      hard:[
        {q:"3(2x-1)=5x+7. Find x.",opts:["A) 8","B) 12","C) 6","D) 10"],ans:"D) 10",exp:"6x-3=5x+7,x=10!"},
        {q:"2x+y=10, x-y=2. Find x.",opts:["A) x=3","B) x=5","C) x=2","D) x=4"],ans:"D) x=4",exp:"Add:3x=12,x=4!"},
        {q:"Factor: x²-9",opts:["A) (x-3)²","B) (x+9)(x-1)","C) (x-9)(x+1)","D) (x+3)(x-3)"],ans:"D) (x+3)(x-3)",exp:"Difference of squares!"},
        {q:"|2x-4|=8. Find x.",opts:["A) x=2 only","B) x=6 only","C) x=0 only","D) x=6 or x=-2"],ans:"D) x=6 or x=-2",exp:"Two cases!"},
        {q:"(3x²y)(4xy³) = ?",opts:["A) 7x²y³","B) 12x²y³","C) 7x³y⁴","D) 12x³y⁴"],ans:"D) 12x³y⁴",exp:"12,x³,y⁴!"},
        {q:"x²=49. Find x.",opts:["A) x=7 only","B) x=-7 only","C) x=24.5","D) x=±7"],ans:"D) x=±7",exp:"√49=±7!"},
        {q:"(2x+3)² = ?",opts:["A) 4x²+9","B) 4x²+6x+9","C) 2x²+12x+9","D) 4x²+12x+9"],ans:"D) 4x²+12x+9",exp:"4x²+12x+9!"},
        {q:"(x+2)(x-3)=0. Find x.",opts:["A) x=2 or 3","B) x=-2 only","C) x=3 only","D) x=-2 or 3"],ans:"D) x=-2 or 3",exp:"Zero product!"},
        {q:"Factor: 2x²+5x+3",opts:["A) (2x+1)(x+3)","B) (x+1)(2x+3)","C) (2x-1)(x+3)","D) (2x+3)(x+1)"],ans:"D) (2x+3)(x+1)",exp:"(2x+3)(x+1)!"},
        {q:"f(x)=3x-2. f(f(2)) = ?",opts:["A) 8","B) 16","C) 4","D) 10"],ans:"D) 10",exp:"f(2)=4,f(4)=10!"},
        {q:"x²-5x=0. Find x.",opts:["A) x=5 only","B) x=0 only","C) x=0 or -5","D) x=0 or 5"],ans:"D) x=0 or 5",exp:"x(x-5)=0!"},
        {q:"(x³)²÷x⁴ = ?",opts:["A) x²","B) x⁸","C) x¹⁰","D) x⁵"],ans:"A) x²",exp:"x⁶÷x⁴=x²!"},
        {q:"(2,7) on y=kx+1. Find k.",opts:["A) 2","B) 4","C) 1","D) 3"],ans:"D) 3",exp:"7=k(2)+1,k=3!"},
        {q:"Rearrange 3x+2y=12 for x.",opts:["A) (12+2y)/3","B) 4-2y","C) (12+y)/3","D) (12-2y)/3"],ans:"D) (12-2y)/3",exp:"3x=12-2y!"},
        {q:"x²-5x=0. Sum of solutions?",opts:["A) 0","B) 10","C) -5","D) 5"],ans:"D) 5",exp:"x=0 or 5; sum=5!"},
      ],
    },
    Geometry:{
      easy:[
        {q:"Area rectangle 8×5 = ?",opts:["A) 26","B) 45","C) 30","D) 40"],ans:"D) 40",exp:"8×5=40!"},
        {q:"Triangle angles sum?",opts:["A) 90°","B) 270°","C) 360°","D) 180°"],ans:"D) 180°",exp:"180°!"},
        {q:"Right angle = ?",opts:["A) 45°","B) 180°","C) 60°","D) 90°"],ans:"D) 90°",exp:"90°!"},
        {q:"Perimeter square side 7?",opts:["A) 14","B) 49","C) 21","D) 28"],ans:"D) 28",exp:"4×7=28!"},
        {q:"Full circle = ?",opts:["A) 180°","B) 270°","C) 90°","D) 360°"],ans:"D) 360°",exp:"360°!"},
        {q:"Area square side 9?",opts:["A) 36","B) 27","C) 18","D) 81"],ans:"D) 81",exp:"9²=81!"},
        {q:"Hypotenuse legs 3,4?",opts:["A) 6","B) 7","C) 4","D) 5"],ans:"D) 5",exp:"3²+4²=25,√25=5!"},
        {q:"Complementary angles sum?",opts:["A) 45°","B) 180°","C) 270°","D) 90°"],ans:"D) 90°",exp:"90°!"},
        {q:"Supplementary angles sum?",opts:["A) 90°","B) 270°","C) 360°","D) 180°"],ans:"D) 180°",exp:"180°!"},
        {q:"Volume cube side 3?",opts:["A) 9","B) 18","C) 6","D) 27"],ans:"D) 27",exp:"3³=27!"},
        {q:"Perimeter rectangle 10×4?",opts:["A) 14","B) 40","C) 8","D) 28"],ans:"D) 28",exp:"2(10+4)=28!"},
        {q:"Area triangle base 6 height 4?",opts:["A) 24","B) 10","C) 6","D) 12"],ans:"D) 12",exp:"½×6×4=12!"},
        {q:"Acute angle?",opts:["A) >90°","B) =90°","C) =180°","D) <90°"],ans:"D) <90°",exp:"Acute<90°!"},
        {q:"Equilateral triangle each angle?",opts:["A) 90°","B) 45°","C) 50°","D) 60°"],ans:"D) 60°",exp:"180÷3=60°!"},
        {q:"Isosceles triangle?",opts:["A) 3 equal","B) No equal","C) 1 equal","D) 2 equal sides"],ans:"D) 2 equal sides",exp:"2 equal sides!"},
      ],
      medium:[
        {q:"Circumference radius 7? (π≈3.14)",opts:["A) 21.98","B) 31.4","C) 153.86","D) 43.96"],ans:"D) 43.96",exp:"2πr=43.96!"},
        {q:"Area triangle base 10 height 6?",opts:["A) 60","B) 32","C) 16","D) 30"],ans:"D) 30",exp:"½×10×6=30!"},
        {q:"Volume cube side 4?",opts:["A) 16","B) 48","C) 24","D) 64"],ans:"D) 64",exp:"4³=64!"},
        {q:"Hexagon angles sum?",opts:["A) 540°","B) 900°","C) 360°","D) 720°"],ans:"D) 720°",exp:"(6-2)×180°=720°!"},
        {q:"Triangle 60°+80°. Third?",opts:["A) 30°","B) 50°","C) 60°","D) 40°"],ans:"D) 40°",exp:"180-60-80=40°!"},
        {q:"Area circle radius 5? (π≈3.14)",opts:["A) 15.7","B) 31.4","C) 78.5","D) 25"],ans:"C) 78.5",exp:"πr²=78.5!"},
        {q:"Surface area cube side 5?",opts:["A) 125","B) 75","C) 25","D) 150"],ans:"D) 150",exp:"6×25=150!"},
        {q:"Pentagon angles sum?",opts:["A) 360°","B) 720°","C) 180°","D) 540°"],ans:"D) 540°",exp:"(5-2)×180°=540°!"},
        {q:"Hypotenuse legs 5,12?",opts:["A) 11","B) 17","C) 15","D) 13"],ans:"D) 13",exp:"5²+12²=169,√169=13!"},
        {q:"Diagonal square side 5? (√2≈1.41)",opts:["A) 5.41","B) 8.05","C) 6.41","D) 7.05"],ans:"D) 7.05",exp:"5√2≈7.05!"},
        {q:"Trapezoid sides 6&10 height 4?",opts:["A) 24","B) 64","C) 16","D) 32"],ans:"D) 32",exp:"½(6+10)×4=32!"},
        {q:"Similar triangles have?",opts:["A) Equal areas","B) Same perimeter","C) Different angles","D) Equal angles, proportional sides"],ans:"D) Equal angles, proportional sides",exp:"Same angles, proportional sides!"},
        {q:"Arc radius 6 angle 90°? (π≈3.14)",opts:["A) 6.28","B) 18.84","C) 3.14","D) 9.42"],ans:"D) 9.42",exp:"¼×2π×6=9.42!"},
        {q:"Octagon each angle?",opts:["A) 120°","B) 150°","C) 108°","D) 135°"],ans:"D) 135°",exp:"(8-2)×180÷8=135°!"},
        {q:"Exterior angle theorem?",opts:["A) Adjacent interior","B) Sum of all 3","C) Supplement","D) Sum of other 2 interior"],ans:"D) Sum of other 2 interior",exp:"Exterior = sum of 2 non-adjacent interior!"},
      ],
      hard:[
        {q:"Sector area radius 8 angle 135°? (π≈3.14)",opts:["A) 56.52","B) 75.36","C) 37.68","D) 100.48"],ans:"B) 75.36",exp:"135/360×π×64≈75.36!"},
        {q:"Sides 5,12,13 — triangle type?",opts:["A) Obtuse","B) Acute","C) Equilateral","D) Right"],ans:"D) Right",exp:"5²+12²=13²!"},
        {q:"Volume sphere radius 3? (π≈3.14)",opts:["A) 75.36","B) 56.52","C) 113.04","D) 37.68"],ans:"C) 113.04",exp:"4/3×π×27≈113.04!"},
        {q:"Angle in semicircle?",opts:["A) 45°","B) 180°","C) 60°","D) 90°"],ans:"D) 90°",exp:"Thales' theorem!"},
        {q:"Surface area sphere radius 5? (π≈3.14)",opts:["A) 62.8","B) 523.33","C) 314","D) 157"],ans:"C) 314",exp:"4πr²=314!"},
        {q:"Volume cone radius 6 height 9? (π≈3.14)",opts:["A) 339.12","B) 508.68","C) 169.56","D) 1017.36"],ans:"A) 339.12",exp:"⅓πr²h≈339.12!"},
        {q:"Chord 16 in circle radius 10. Distance from centre?",opts:["A) 4","B) 8","C) 5","D) 6"],ans:"D) 6",exp:"√(100-64)=6!"},
        {q:"Chords: 3×8=4×x. Find x.",opts:["A) 4","B) 8","C) 5","D) 6"],ans:"D) 6",exp:"24=4x,x=6!"},
        {q:"Cosine rule b=5,c=7,A=60°. Find a.",opts:["A) 4","B) 7","C) 5","D) 6"],ans:"D) 6",exp:"a²=25+49-35=39≈6!"},
        {q:"Inscribed angle = ? of central angle",opts:["A) Double","B) Triple","C) Equal","D) Half"],ans:"D) Half",exp:"Inscribed=½ central!"},
        {q:"Equilateral triangle side 8 area? (√3≈1.73)",opts:["A) 16","B) 32","C) 27.7","D) 27.71"],ans:"D) 27.71",exp:"(√3/4)×64≈27.71!"},
        {q:"Tangent perpendicular to?",opts:["A) Chord","B) Another tangent","C) Diameter","D) Radius at contact"],ans:"D) Radius at contact",exp:"Tangent⊥radius!"},
        {q:"Two tangents, angle 60° between. Angle between radii?",opts:["A) 60°","B) 240°","C) 180°","D) 120°"],ans:"D) 120°",exp:"90+90+60+x=360,x=120°!"},
        {q:"Prism: triangular base 12 length 9. Volume?",opts:["A) 21","B) 144","C) 72","D) 108"],ans:"D) 108",exp:"12×9=108!"},
        {q:"Regular hexagon side 6 area? (√3≈1.73)",opts:["A) 72","B) 93.5","C) 54","D) 93.53"],ans:"D) 93.53",exp:"(3√3/2)×36≈93.53!"},
      ],
    },
    Percentages:{
      easy:[
        {q:"20% of 80 = ?",opts:["A) 12","B) 20","C) 8","D) 16"],ans:"D) 16",exp:"0.20×80=16!"},
        {q:"50% of 60 = ?",opts:["A) 20","B) 40","C) 10","D) 30"],ans:"D) 30",exp:"60÷2=30!"},
        {q:"10% of 150 = ?",opts:["A) 5","B) 20","C) 1.5","D) 15"],ans:"D) 15",exp:"150÷10=15!"},
        {q:"0.35 as a percentage?",opts:["A) 3.5%","B) 350%","C) 0.35%","D) 35%"],ans:"D) 35%",exp:"0.35×100=35%!"},
        {q:"25% of 200 = ?",opts:["A) 25","B) 75","C) 20","D) 50"],ans:"D) 50",exp:"200÷4=50!"},
        {q:"15 out of 60 = ?%",opts:["A) 20%","B) 30%","C) 15%","D) 25%"],ans:"D) 25%",exp:"15/60=25%!"},
        {q:"75% of 100 = ?",opts:["A) 25","B) 100","C) 50","D) 75"],ans:"D) 75",exp:"75%!"},
        {q:"3/4 as a percentage?",opts:["A) 34%","B) 100%","C) 43%","D) 75%"],ans:"D) 75%",exp:"3÷4=0.75=75%!"},
        {q:"5% of 80 = ?",opts:["A) 2","B) 6","C) 0.5","D) 4"],ans:"D) 4",exp:"0.05×80=4!"},
        {q:"30 out of 120 = ?%",opts:["A) 20%","B) 30%","C) 15%","D) 25%"],ans:"D) 25%",exp:"30/120=25%!"},
        {q:"50% of 50 = ?",opts:["A) 100","B) 30","C) 20","D) 25"],ans:"D) 25",exp:"50÷2=25!"},
        {q:"0.08 as a percentage?",opts:["A) 0.8%","B) 80%","C) 0.08%","D) 8%"],ans:"D) 8%",exp:"0.08×100=8%!"},
        {q:"40% of 250 = ?",opts:["A) 80","B) 120","C) 60","D) 100"],ans:"D) 100",exp:"0.4×250=100!"},
        {q:"12 out of 48 = ?%",opts:["A) 20%","B) 30%","C) 12%","D) 25%"],ans:"D) 25%",exp:"12/48=25%!"},
        {q:"100% of 47 = ?",opts:["A) 0","B) 100","C) 4.7","D) 47"],ans:"D) 47",exp:"100% = itself!"},
      ],
      medium:[
        {q:"$50 shirt 30% off. Save?",opts:["A) $10","B) $20","C) $25","D) $15"],ans:"D) $15",exp:"30%×$50=$15!"},
        {q:"$40 to $50. % increase?",opts:["A) 20%","B) 30%","C) 10%","D) 25%"],ans:"D) 25%",exp:"10/40×100=25%!"},
        {q:"75% of 200 = ?",opts:["A) 125","B) 175","C) 100","D) 150"],ans:"D) 150",exp:"0.75×200=150!"},
        {q:"50 to 75. % increase?",opts:["A) 40%","B) 60%","C) 25%","D) 50%"],ans:"D) 50%",exp:"25/50×100=50%!"},
        {q:"8% tax on $25 = ?",opts:["A) $1.60","B) $3.00","C) $2.50","D) $2.00"],ans:"D) $2.00",exp:"0.08×25=$2!"},
        {q:"40% of 30 students = ?",opts:["A) 10","B) 14","C) 8","D) 12"],ans:"D) 12",exp:"0.4×30=12!"},
        {q:"$70 from $100. % discount?",opts:["A) 20%","B) 40%","C) 25%","D) 30%"],ans:"D) 30%",exp:"30/100=30%!"},
        {q:"$350 with 15% off = ?",opts:["A) $300","B) $322.50","C) $280","D) $297.50"],ans:"D) $297.50",exp:"$350×0.85=$297.50!"},
        {q:"5000 grows 10% = ?",opts:["A) 5010","B) 5100","C) 5500","D) 5050"],ans:"C) 5500",exp:"5000×1.10=5500!"},
        {q:"35% of 480 = ?",opts:["A) 148","B) 180","C) 132","D) 168"],ans:"D) 168",exp:"0.35×480=168!"},
        {q:"27 out of 90 = ?%",opts:["A) 20%","B) 40%","C) 27%","D) 30%"],ans:"D) 30%",exp:"27/90=30%!"},
        {q:"$85 drops 20% = ?",opts:["A) $60","B) $75","C) $65","D) $68"],ans:"D) $68",exp:"$85×0.80=$68!"},
        {q:"45% of 600 = ?",opts:["A) 250","B) 300","C) 225","D) 270"],ans:"D) 270",exp:"0.45×600=270!"},
        {q:"+25% gives $100. Original?",opts:["A) $75","B) $85","C) $70","D) $80"],ans:"D) $80",exp:"x×1.25=100,x=$80!"},
        {q:"7 out of 28 = ?%",opts:["A) 20%","B) 30%","C) 7%","D) 25%"],ans:"D) 25%",exp:"7/28=25%!"},
      ],
      hard:[
        {q:"Buy $600, sell $750. % profit?",opts:["A) 20%","B) 30%","C) 15%","D) 25%"],ans:"D) 25%",exp:"150/600=25%!"},
        {q:"20% off then 10% tax on $100?",opts:["A) $88","B) $92","C) $86","D) $90"],ans:"A) $88",exp:"$100×0.8×1.1=$88!"},
        {q:"Down 15% then up 20%. Net change?",opts:["A) +2%","B) -5%","C) +5%","D) +3%"],ans:"A) +2%",exp:"0.85×1.2=1.02→+2%!"},
        {q:"$1000 at 10% compound 2 years?",opts:["A) $1200","B) $1150","C) $1100","D) $1210"],ans:"D) $1210",exp:"1000×1.1²=$1210!"},
        {q:"SP $140, CP $112. % profit?",opts:["A) 20%","B) 30%","C) 15%","D) 25%"],ans:"D) 25%",exp:"28/112=25%!"},
        {q:"CP $250, SP $200. % loss?",opts:["A) 15%","B) 25%","C) 10%","D) 20%"],ans:"D) 20%",exp:"50/250=20%!"},
        {q:"+40% gives 98. Original?",opts:["A) 60","B) 75","C) 58","D) 70"],ans:"D) 70",exp:"x×1.4=98,x=70!"},
        {q:"30% loss → sold $350. CP?",opts:["A) $455","B) $490","C) $420","D) $500"],ans:"D) $500",exp:"CP×0.7=350,CP=$500!"},
        {q:"Discounts 10% then 20%. Equivalent?",opts:["A) 30%","B) 26%","C) 24%","D) 28%"],ans:"D) 28%",exp:"1-0.72=28%!"},
        {q:"SP $325 at 30% profit. CP?",opts:["A) $227.50","B) $260","C) $275","D) $250"],ans:"D) $250",exp:"$325÷1.3=$250!"},
        {q:"$5000 at 8% simple 3 years?",opts:["A) $6000","B) $6400","C) $5800","D) $6200"],ans:"D) $6200",exp:"5000×0.08×3=1200,total=6200!"},
        {q:"+15% then -15% from $100?",opts:["A) $100","B) $98.25","C) $99.25","D) $97.75"],ans:"D) $97.75",exp:"100×1.15×0.85=$97.75!"},
        {q:"45 is ?% more than 36?",opts:["A) 20%","B) 30%","C) 9%","D) 25%"],ans:"D) 25%",exp:"9/36=25%!"},
        {q:"$2000 at 5% compound 3 years. Interest?",opts:["A) $315.25","B) $300","C) $310","D) $320"],ans:"A) $315.25",exp:"2000×(1.05³-1)≈$315.25!"},
        {q:"45 out of 150 = ?%",opts:["A) 25%","B) 35%","C) 20%","D) 30%"],ans:"D) 30%",exp:"45/150=30%!"},
      ],
    },
    Integers:{
      easy:[
        {q:"🌡️ -5°C + 8°C = ?",opts:["A) 2°C","B) 4°C","C) -3°C","D) 3°C"],ans:"D) 3°C",exp:"-5+8=3°C!"},
        {q:"-3 + 7 = ?",opts:["A) -4","B) 10","C) -10","D) 4"],ans:"D) 4",exp:"-3+7=4!"},
        {q:"|-7| = ?",opts:["A) -7","B) 1/7","C) -1/7","D) 7"],ans:"D) 7",exp:"Absolute value=7!"},
        {q:"-10 + 6 = ?",opts:["A) 16","B) -5","C) -16","D) -4"],ans:"D) -4",exp:"-10+6=-4!"},
        {q:"Greatest: -3,-7,-1,-5?",opts:["A) -3","B) -7","C) -5","D) -1"],ans:"D) -1",exp:"-1 closest to 0!"},
        {q:"5 + (-3) = ?",opts:["A) -8","B) 8","C) -2","D) 2"],ans:"D) 2",exp:"5-3=2!"},
        {q:"-4 + (-3) = ?",opts:["A) 1","B) 12","C) -1","D) -7"],ans:"D) -7",exp:"-4-3=-7!"},
        {q:"-8 + 8 = ?",opts:["A) 16","B) -16","C) 1","D) 0"],ans:"D) 0",exp:"x+(-x)=0!"},
        {q:"Order from least: 3,-2,0,-5",opts:["A) 0,-2,-5,3","B) -2,-5,0,3","C) 3,0,-2,-5","D) -5,-2,0,3"],ans:"D) -5,-2,0,3",exp:"-5<-2<0<3!"},
        {q:"7 - 10 = ?",opts:["A) 3","B) 17","C) -17","D) -3"],ans:"D) -3",exp:"7-10=-3!"},
        {q:"|12| = ?",opts:["A) -12","B) 1/12","C) -1/12","D) 12"],ans:"D) 12",exp:"|positive|=itself!"},
        {q:"-6 + 2 = ?",opts:["A) -8","B) 8","C) 4","D) -4"],ans:"D) -4",exp:"-6+2=-4!"},
        {q:"Smaller: -4 or -9?",opts:["A) -4","B) Equal","C) Cannot say","D) -9"],ans:"D) -9",exp:"-9 further from 0!"},
        {q:"-3 - 4 = ?",opts:["A) 1","B) 12","C) -1","D) -7"],ans:"D) -7",exp:"-3-4=-7!"},
        {q:"0 - 5 = ?",opts:["A) 5","B) 0","C) 50","D) -5"],ans:"D) -5",exp:"0-5=-5!"},
      ],
      medium:[
        {q:"-3 × -4 = ?",opts:["A) -12","B) 7","C) -7","D) 12"],ans:"D) 12",exp:"neg×neg=pos!"},
        {q:"-8 ÷ 2 = ?",opts:["A) 4","B) -6","C) 6","D) -4"],ans:"D) -4",exp:"neg÷pos=neg!"},
        {q:"5 - (-3) = ?",opts:["A) 2","B) -8","C) 15","D) 8"],ans:"D) 8",exp:"5+3=8!"},
        {q:"(-6)+(-4) = ?",opts:["A) 2","B) -2","C) 24","D) -10"],ans:"D) -10",exp:"-6+(-4)=-10!"},
        {q:"-15 ÷ -3 = ?",opts:["A) -5","B) -12","C) 45","D) 5"],ans:"D) 5",exp:"neg÷neg=pos!"},
        {q:"-7 × 3 = ?",opts:["A) 21","B) 4","C) -4","D) -21"],ans:"D) -21",exp:"neg×pos=neg!"},
        {q:"(-4)² = ?",opts:["A) -16","B) -8","C) 8","D) 16"],ans:"D) 16",exp:"(-4)×(-4)=16!"},
        {q:"-2×-3×-4 = ?",opts:["A) 24","B) 9","C) -9","D) -24"],ans:"D) -24",exp:"3 negatives=negative!"},
        {q:"-48 ÷ -6 = ?",opts:["A) -8","B) -42","C) 42","D) 8"],ans:"D) 8",exp:"neg÷neg=pos!"},
        {q:"(-5+3)×(-2) = ?",opts:["A) -4","B) 16","C) -16","D) 4"],ans:"D) 4",exp:"(-2)×(-2)=4!"},
        {q:"-3² = ?",opts:["A) 9","B) -6","C) 6","D) -9"],ans:"D) -9",exp:"-(3²)=-9!"},
        {q:"-4-(-7)+(-2) = ?",opts:["A) -13","B) 5","C) 13","D) 1"],ans:"D) 1",exp:"-4+7-2=1!"},
        {q:"(-8)÷(-2)×(-3) = ?",opts:["A) 12","B) -48","C) 48","D) -12"],ans:"D) -12",exp:"4×(-3)=-12!"},
        {q:"(-1)¹⁰⁰ = ?",opts:["A) -100","B) -1","C) 100","D) 1"],ans:"D) 1",exp:"Even power=1!"},
        {q:"|−3|+|−5|−|4| = ?",opts:["A) 12","B) -4","C) 4","D) -12"],ans:"C) 4",exp:"3+5-4=4!"},
      ],
      hard:[
        {q:"(-2)³+(-3)² = ?",opts:["A) -17","B) 17","C) 1","D) -1"],ans:"C) 1",exp:"-8+9=1!"},
        {q:"x=-3. x²-2x+5 = ?",opts:["A) 8","B) 20","C) 10","D) 14"],ans:"B) 20",exp:"9+6+5=20!"},
        {q:"-2³+(-2)³ = ?",opts:["A) 0","B) -16","C) 16","D) -8"],ans:"B) -16",exp:"-8+(-8)=-16!"},
        {q:"(-3)×(-4)+(-5)×2 = ?",opts:["A) 2","B) 22","C) -2","D) -22"],ans:"A) 2",exp:"12+(-10)=2!"},
        {q:"|x-3|=7. Find x.",opts:["A) x=10 only","B) x=-4 only","C) x=4 or 10","D) x=10 or -4"],ans:"D) x=10 or -4",exp:"x-3=±7!"},
        {q:"(-5)² vs -5²?",opts:["A) Both -25","B) Both 25","C) (-5)²=-25","D) (-5)²=25 but -5²=-25"],ans:"D) (-5)²=25 but -5²=-25",exp:"Brackets matter!"},
        {q:"|2x+1|=9. Find x.",opts:["A) x=4 only","B) x=5 only","C) x=4 or 5","D) x=4 or -5"],ans:"D) x=4 or -5",exp:"2x+1=±9!"},
        {q:"Sum of integers -5 to 5?",opts:["A) 10","B) -10","C) 5","D) 0"],ans:"D) 0",exp:"Positives cancel negatives!"},
        {q:"(-1)+(-1)²+(-1)³+(-1)⁴ = ?",opts:["A) 4","B) 2","C) -4","D) 0"],ans:"D) 0",exp:"-1+1-1+1=0!"},
        {q:"-3²×(-2)³÷(-6) = ?",opts:["A) 12","B) -12","C) 6","D) -6"],ans:"B) -12",exp:"-9×(-8)÷(-6)=-12!"},
        {q:"Greatest: (-2)⁵,(-3)⁴,-5²,(-1)¹⁰",opts:["A) -5²","B) (-2)⁵","C) (-1)¹⁰","D) (-3)⁴"],ans:"D) (-3)⁴",exp:"81>1>-25>-32!"},
        {q:"Product=-36, sum=5. Numbers?",opts:["A) 6,-6","B) 9,-4","C) 4,-9","D) -4 and 9"],ans:"D) -4 and 9",exp:"-4+9=5,-4×9=-36!"},
        {q:"-|-(−6)| = ?",opts:["A) 6","B) -36","C) 36","D) -6"],ans:"D) -6",exp:"|6|=6, then negate=-6!"},
        {q:"a=-2,b=3. a²b-ab² = ?",opts:["A) -6","B) -30","C) 6","D) 30"],ans:"D) 30",exp:"4×3-(-2×9)=12+18=30!"},
        {q:"Greatest: -(-3),-|−2|,-(-4)?",opts:["A) -|−2|","B) -(-3)","C) Equal","D) -(-4)"],ans:"D) -(-4)",exp:"-(-4)=4 is greatest!"},
      ],
    },
  },
  "9-12":{
    "Linear Equations":{
      easy:[
        {q:"Slope through (2,3) and (4,7)?",opts:["A) 1","B) 3","C) 0.5","D) 2"],ans:"D) 2",exp:"(7-3)/(4-2)=2!"},
        {q:"Y-intercept of y=3x+7?",opts:["A) 3","B) -7","C) -3","D) 7"],ans:"D) 7",exp:"b=7!"},
        {q:"2x+5=3x-1. Find x.",opts:["A) 4","B) 8","C) 3","D) 6"],ans:"D) 6",exp:"x=6!"},
        {q:"Slope of horizontal line?",opts:["A) 1","B) Undefined","C) -1","D) 0"],ans:"D) 0",exp:"Horizontal=0 slope!"},
        {q:"y=2x-4, x=5. Find y.",opts:["A) 5","B) 8","C) 14","D) 6"],ans:"D) 6",exp:"y=2(5)-4=6!"},
        {q:"Slope 3, y-intercept -2?",opts:["A) y=2x-3","B) y=-2x+3","C) y=3x+2","D) y=3x-2"],ans:"D) y=3x-2",exp:"y=3x-2!"},
        {q:"Slope of vertical line?",opts:["A) 0","B) 1","C) -1","D) Undefined"],ans:"D) Undefined",exp:"Vertical=undefined!"},
        {q:"5x-3=12. Find x.",opts:["A) 2","B) 4","C) 1","D) 3"],ans:"D) 3",exp:"5x=15,x=3!"},
        {q:"(3,7) on y=2x+1?",opts:["A) (2,6)","B) (1,4)","C) (0,2)","D) (3,7)"],ans:"D) (3,7)",exp:"y=2(3)+1=7✓"},
        {q:"x-intercept of y=3x-6?",opts:["A) -6","B) 3","C) -2","D) 2"],ans:"D) 2",exp:"0=3x-6,x=2!"},
        {q:"Parallel lines have?",opts:["A) Same y-intercept","B) Perp slopes","C) Different slopes","D) Same slope"],ans:"D) Same slope",exp:"Parallel=same slope!"},
        {q:"3(x-2)=9. Find x.",opts:["A) 4","B) 2","C) 6","D) 5"],ans:"D) 5",exp:"x-2=3,x=5!"},
        {q:"Intersection of y=x and y=2?",opts:["A) (1,2)","B) (0,2)","C) (2,0)","D) (2,2)"],ans:"D) (2,2)",exp:"x=2 when y=2!"},
        {q:"Gradient of y=5-3x?",opts:["A) 5","B) 2","C) 1","D) -3"],ans:"D) -3",exp:"Gradient=-3!"},
        {q:"x/3-1=4. Find x.",opts:["A) 10","B) 18","C) 9","D) 15"],ans:"D) 15",exp:"x/3=5,x=15!"},
      ],
      medium:[
        {q:"x+y=10, x-y=4. Find x.",opts:["A) x=5","B) x=8","C) x=6","D) x=7"],ans:"D) x=7",exp:"Add:2x=14,x=7!"},
        {q:"Line (1,2) slope 3. y when x=4?",opts:["A) 8","B) 14","C) 10","D) 11"],ans:"D) 11",exp:"y=3x-1,y(4)=11!"},
        {q:"Distance (1,2) to (4,6)?",opts:["A) 5","B) 7","C) 3","D) 4"],ans:"A) 5",exp:"√(9+16)=5!"},
        {q:"Midpoint (2,4) and (8,10)?",opts:["A) (4,6)","B) (6,8)","C) (3,5)","D) (5,7)"],ans:"D) (5,7)",exp:"(5,7)!"},
        {q:"Slope perp to y=2x+1?",opts:["A) 2","B) 1","C) -2","D) -1/2"],ans:"D) -1/2",exp:"-1/m=-1/2!"},
        {q:"Line through (0,3) and (2,7)?",opts:["A) y=2x+5","B) y=3x+3","C) y=x+3","D) y=2x+3"],ans:"D) y=2x+3",exp:"slope=2,b=3!"},
        {q:"y=x+4 crosses x-axis at?",opts:["A) x=4","B) x=2","C) x=-2","D) x=-4"],ans:"D) x=-4",exp:"0=x+4,x=-4!"},
        {q:"Slope -2 through (3,1). y-intercept?",opts:["A) 5","B) 9","C) 3","D) 7"],ans:"D) 7",exp:"y=-2x+7,b=7!"},
        {q:"Are y=2x+3 and y=2x-1 parallel?",opts:["A) No intersect","B) Same line","C) Perp","D) Yes same slope"],ans:"D) Yes same slope",exp:"Both slope=2!"},
        {q:"4x-3=2x+9. Find x.",opts:["A) 3","B) 7","C) 4","D) 6"],ans:"D) 6",exp:"2x=12,x=6!"},
        {q:"Gradient of 3y=6x-9?",opts:["A) 6","B) -3","C) 3","D) 2"],ans:"D) 2",exp:"y=2x-3,gradient=2!"},
        {q:"2x-y=5, x+y=4. Find x.",opts:["A) x=2","B) x=4","C) x=2","D) x=3"],ans:"D) x=3",exp:"3x=9,x=3!"},
        {q:"(2,k) on y=3x-4. Find k.",opts:["A) 1","B) 3","C) 5","D) 2"],ans:"D) 2",exp:"k=3(2)-4=2!"},
        {q:"Slope joining (a,2a) and (3a,4a)?",opts:["A) 2","B) a","C) 0.5","D) 1"],ans:"D) 1",exp:"2a/2a=1!"},
        {q:"3x+2y=16, y=x+2. Find x.",opts:["A) x=2.4","B) x=3","C) x=4","D) x=2"],ans:"A) x=2.4",exp:"5x=12,x=2.4!"},
      ],
      hard:[
        {q:"3x+2y=18, 2x-y=5. Find x+y.",opts:["A) 7","B) 9","C) 5","D) 8"],ans:"A) 7",exp:"x=4,y=3,x+y=7!"},
        {q:"Distance (3,4) to line 3x+4y=0?",opts:["A) 5","B) 7","C) 3","D) 4"],ans:"A) 5",exp:"|9+16|/5=5!"},
        {q:"Triangle y=x,y=0,x=4. Area?",opts:["A) 4","B) 16","C) 6","D) 8"],ans:"D) 8",exp:"½×4×4=8!"},
        {q:"2x+3y=6 and 4x+6y=12 are?",opts:["A) Perp","B) Intersect","C) Same line","D) Parallel different"],ans:"C) Same line",exp:"Second=2×first!"},
        {q:"|x-2|=|2x-1|. Find x.",opts:["A) x=-1 or 1","B) x=1 only","C) x=3 only","D) x=-1 only"],ans:"A) x=-1 or 1",exp:"Two cases give x=-1 or 1!"},
        {q:"Line through (-1,3) and (2,-3)?",opts:["A) y=-2x+1","B) y=-3x+2","C) y=2x-1","D) y=-2x-1"],ans:"A) y=-2x+1",exp:"slope=-2,y=-2x+1!"},
        {q:"2x+y=5 and 4x+2y=11 — solutions?",opts:["A) Exactly one","B) Infinite","C) Three","D) None"],ans:"D) None",exp:"4x+2y=10≠11!"},
        {q:"kx+2y=6 perp to 3x-y=4. Find k.",opts:["A) 6","B) -6","C) 3","D) 2/3"],ans:"D) 2/3",exp:"(-k/2)(3)=-1,k=2/3!"},
        {q:"Max z=3x+4y, x+y≤6,x≥0,y≥0?",opts:["A) 18","B) 24","C) 20","D) 22"],ans:"B) 24",exp:"(0,6):z=24 max!"},
        {q:"x+y+z=6,x-y=2,2x+z=8. Find z.",opts:["A) 1","B) 3","C) 4","D) 2"],ans:"D) 2",exp:"x=3,y=1,z=2!"},
        {q:"(x+1)/2+(x-1)/3=2. Find x.",opts:["A) 11/5","B) 2","C) 3","D) 4"],ans:"A) 11/5",exp:"5x=11,x=11/5!"},
        {q:"Line bisecting x=0,y=0 in Q1?",opts:["A) y=2x","B) y=-x","C) y=x/2","D) y=x"],ans:"D) y=x",exp:"y=x makes 45° with both axes!"},
        {q:"(1,2),(3,4),(5,c) collinear. Find c.",opts:["A) 5","B) 7","C) 4","D) 6"],ans:"D) 6",exp:"slope=1,c=4+2=6!"},
        {q:"Perp to 2x+3y=6 through (1,2). y-int?",opts:["A) 1/2","B) 2","C) 3/2","D) 1"],ans:"A) 1/2",exp:"perp slope=3/2,b=1/2!"},
        {q:"y=x+2,y=3x-2,y=ax+6 concurrent. Find a.",opts:["A) -1","B) 2","C) 0","D) -2"],ans:"A) -1",exp:"Intersect at (2,4);4=2a+6,a=-1!"},
      ],
    },
    Quadratics:{
      easy:[
        {q:"x²-5x+6=0. Solve.",opts:["A) x=1,6","B) x=-2,-3","C) x=2,4","D) x=2,3"],ans:"D) x=2,3",exp:"(x-2)(x-3)=0!"},
        {q:"a>0 in y=ax². Parabola opens?",opts:["A) Left","B) Right","C) Down","D) Up"],ans:"D) Up",exp:"Positive a→up!"},
        {q:"(x+3)² = ?",opts:["A) x²+9","B) x²+3x+9","C) x²+6x+9","D) x²+6x+6"],ans:"C) x²+6x+9",exp:"x²+6x+9!"},
        {q:"x²=49. Find x.",opts:["A) x=7 only","B) x=-7 only","C) x=24.5","D) x=±7"],ans:"D) x=±7",exp:"√49=±7!"},
        {q:"Axis of symmetry y=x²-6x+5?",opts:["A) x=5","B) x=1","C) x=6","D) x=3"],ans:"D) x=3",exp:"-b/2a=6/2=3!"},
        {q:"Sum of roots x²-5x+6=0?",opts:["A) 6","B) -6","C) -5","D) 5"],ans:"D) 5",exp:"Sum=-b/a=5!"},
        {q:"Discriminant x²-4x+4=0?",opts:["A) 4","B) -4","C) 8","D) 0"],ans:"D) 0",exp:"16-16=0!"},
        {q:"√(x²) = ?",opts:["A) x²","B) x/2","C) 2x","D) |x|"],ans:"D) |x|",exp:"√(x²)=|x|!"},
        {q:"(x-2)²=9. Solve.",opts:["A) x=1","B) x=2","C) x=7","D) x=5 or -1"],ans:"D) x=5 or -1",exp:"x-2=±3!"},
        {q:"Product of roots x²-7x+10=0?",opts:["A) -7","B) -10","C) 7","D) 10"],ans:"D) 10",exp:"c/a=10!"},
        {q:"x²-16=0. Solve.",opts:["A) x=4 only","B) x=8","C) x=16","D) x=±4"],ans:"D) x=±4",exp:"x²=16,x=±4!"},
        {q:"Discriminant<0 means?",opts:["A) 2 equal real","B) 2 different real","C) 1 real","D) No real roots"],ans:"D) No real roots",exp:"No real roots!"},
        {q:"x²+2x+1 in vertex form?",opts:["A) (x-1)²","B) (x+2)²","C) (x-2)²","D) (x+1)²"],ans:"D) (x+1)²",exp:"(x+1)²!"},
        {q:"x²+6x+9=0. Solve.",opts:["A) x=3 or -3","B) x=9","C) x=±3","D) x=-3"],ans:"D) x=-3",exp:"(x+3)²=0,x=-3!"},
        {q:"Quadratic with roots 4,-1?",opts:["A) x²-3x-4","B) x²+3x-4","C) x²-3x+4","D) x²+3x+4"],ans:"A) x²-3x-4",exp:"(x-4)(x+1)=x²-3x-4!"},
      ],
      medium:[
        {q:"Quadratic formula?",opts:["A) (-b±√b²-4ac)/a","B) (-b+√b²+4ac)/2a","C) (-b±√b²-4ac)/2","D) (-b±√b²-4ac)/2a"],ans:"D) (-b±√b²-4ac)/2a",exp:"The quadratic formula!"},
        {q:"2x²-5x-3=0. Solve.",opts:["A) x=3,x=-1","B) x=3,x=-½","C) x=-3,x=1","D) x=-3,x=½"],ans:"B) x=3,x=-½",exp:"(2x+1)(x-3)=0!"},
        {q:"Vertex of y=2(x-3)²+5?",opts:["A) (5,3)","B) (-3,5)","C) (-3,-5)","D) (3,5)"],ans:"D) (3,5)",exp:"Vertex=(3,5)!"},
        {q:"x²+4x-12=0. Roots?",opts:["A) x=3,x=-4","B) x=-6,x=2","C) x=4,x=-3","D) x=2,x=-6"],ans:"B) x=-6,x=2",exp:"(x+6)(x-2)=0!"},
        {q:"y=-(x-2)²+7. Max/min?",opts:["A) Min=7","B) Max=-7","C) Min=-7","D) Max=7"],ans:"D) Max=7",exp:"a<0→max=7!"},
        {q:"Discriminant 3x²+4x+2=0?",opts:["A) 8","B) 40","C) -8","D) 24"],ans:"C) -8",exp:"16-24=-8!"},
        {q:"x²+8x+?=perfect square",opts:["A) 8","B) 64","C) 4","D) 16"],ans:"D) 16",exp:"(8/2)²=16!"},
        {q:"Equal roots in x²+kx+9=0. Find k.",opts:["A) 3","B) 9","C) 4","D) 6"],ans:"D) 6",exp:"k²=36,k=6!"},
        {q:"Factor: 6x²+7x+2",opts:["A) (3x+2)(2x+1)","B) (6x+1)(x+2)","C) (2x+2)(3x+1)","D) (3x+1)(2x+2)"],ans:"A) (3x+2)(2x+1)",exp:"Check: 6x²+7x+2✓"},
        {q:"Min of y=x²-4x+5?",opts:["A) 5","B) -4","C) 4","D) 1"],ans:"D) 1",exp:"Vertex=(2,1),min=1!"},
        {q:"2x²-5x+3=0. Sum & product of roots?",opts:["A) S=5/2,P=3/2","B) S=5,P=3","C) S=-5/2,P=3","D) S=5/2,P=3"],ans:"A) S=5/2,P=3/2",exp:"S=5/2,P=3/2!"},
        {q:"(2x-1)(x+3)=0. Solve.",opts:["A) x=2 or -3","B) x=-1 or 3","C) x=-2 or 3","D) x=½ or -3"],ans:"D) x=½ or -3",exp:"Zero product!"},
        {q:"Sum of roots α+β = ?",opts:["A) c/a","B) b/a","C) a/b","D) -b/a"],ans:"D) -b/a",exp:"Vieta's formula!"},
        {q:"2x²=8. Solve.",opts:["A) x=2","B) x=-2","C) x=4 or -4","D) x=2 or -2"],ans:"D) x=2 or -2",exp:"x²=4,x=±2!"},
        {q:"Range of y=x²-4x+5?",opts:["A) y≥0","B) y≥5","C) y≥4","D) y≥1"],ans:"D) y≥1",exp:"Min=1!"},
      ],
      hard:[
        {q:"x⁴-5x²+4=0. Solve.",opts:["A) x=±1,±4","B) x=±2,±4","C) x=±1,±2","D) x=1,2"],ans:"C) x=±1,±2",exp:"u=x²: u=1 or 4!"},
        {q:"α²+β² where α,β roots of x²+bx+c=0?",opts:["A) b²-4c","B) b²+4c","C) b²-2c","D) b²+2c"],ans:"C) b²-2c",exp:"(α+β)²-2αβ=b²-2c!"},
        {q:"Quadratic with roots 2+√3 and 2-√3?",opts:["A) x²-4x+1","B) x²+4x+1","C) x²-4x-1","D) x²+4x-1"],ans:"A) x²-4x+1",exp:"Sum=4,product=1!"},
        {q:"Min of x²+6x+11?",opts:["A) 11","B) -9","C) 6","D) 2"],ans:"D) 2",exp:"(x+3)²+2,min=2!"},
        {q:"x²-2x-1=0 exact solution?",opts:["A) x=1±√2","B) x=2±√2","C) x=(2±√8)/2","D) x=±√2"],ans:"A) x=1±√2",exp:"x=(2±√8)/2=1±√2!"},
        {q:"Solutions of x²+|x|-2=0?",opts:["A) 0","B) 3","C) 4","D) 2"],ans:"D) 2",exp:"x=1 and x=-1!"},
        {q:"x²-4x+p=0 roots differ by 2. Find p.",opts:["A) 2","B) 4","C) 5","D) 3"],ans:"D) 3",exp:"(α-β)²=4,p=3!"},
        {q:"2x²+3x-1=0 (2dp)",opts:["A) 0.28 or -1.78","B) 0.38 or -1.28","C) 0.28 or -1.28","D) 0.38 or -1.78"],ans:"A) 0.28 or -1.78",exp:"x=(-3±√17)/4!"},
        {q:"x=2 root of 3x²+kx-10=0. Find k.",opts:["A) -1","B) -3","C) 1","D) 3"],ans:"A) -1",exp:"12+2k-10=0,k=-1!"},
        {q:"Min of y=2x²-4x+5?",opts:["A) 5","B) 1","C) 4","D) 3"],ans:"D) 3",exp:"x=1,y=2-4+5=3!"},
        {q:"Product×sum for x²-x-1=0?",opts:["A) 1","B) -1","C) 2","D) 0"],ans:"B) -1",exp:"Sum=1,product=-1,product=-1!"},
        {q:"Equal roots 4x²-12x+k=0. Find k.",opts:["A) 12","B) 6","C) 4","D) 9"],ans:"D) 9",exp:"144-16k=0,k=9!"},
        {q:"x+1/x=2.5. Solve.",opts:["A) x=1 or 0.5","B) x=2 or 0.5","C) x=1 or 2","D) x=2 or 1"],ans:"B) x=2 or 0.5",exp:"(2x-1)(x-2)=0!"},
        {q:"|x²-4|=0. Solve.",opts:["A) x=4","B) x=0","C) x=±2","D) x=2"],ans:"C) x=±2",exp:"x²=4,x=±2!"},
        {q:"1/α+1/β for 3x²-5x+2=0?",opts:["A) 5/3","B) 2/3","C) 5/2","D) 3/2"],ans:"C) 5/2",exp:"(α+β)/αβ=(5/3)/(2/3)=5/2!"},
      ],
    },
    Trigonometry:{
      easy:[
        {q:"sin(90°) = ?",opts:["A) 0","B) -1","C) undefined","D) 1"],ans:"D) 1",exp:"sin(90°)=1!"},
        {q:"cos(0°) = ?",opts:["A) 0","B) -1","C) undefined","D) 1"],ans:"D) 1",exp:"cos(0°)=1!"},
        {q:"tan(45°) = ?",opts:["A) 0","B) √2","C) 0.5","D) 1"],ans:"D) 1",exp:"tan(45°)=1!"},
        {q:"cos(90°) = ?",opts:["A) 1","B) -1","C) undefined","D) 0"],ans:"D) 0",exp:"cos(90°)=0!"},
        {q:"sin²θ+cos²θ = ?",opts:["A) 0","B) 2","C) sin2θ","D) 1"],ans:"D) 1",exp:"Pythagorean identity!"},
        {q:"sin(30°) = ?",opts:["A) √3/2","B) 1","C) √2/2","D) 1/2"],ans:"D) 1/2",exp:"sin(30°)=½!"},
        {q:"cos(60°) = ?",opts:["A) √3/2","B) 1","C) √2/2","D) 1/2"],ans:"D) 1/2",exp:"cos(60°)=½!"},
        {q:"tan(0°) = ?",opts:["A) 1","B) undefined","C) -1","D) 0"],ans:"D) 0",exp:"tan(0°)=0!"},
        {q:"sin(60°) = ?",opts:["A) 1/2","B) 1","C) √2/2","D) √3/2"],ans:"D) √3/2",exp:"sin(60°)=√3/2!"},
        {q:"cos(30°) = ?",opts:["A) 1/2","B) 1","C) √2/2","D) √3/2"],ans:"D) √3/2",exp:"cos(30°)=√3/2!"},
        {q:"tan(90°) = ?",opts:["A) 0","B) 1","C) -1","D) Undefined"],ans:"D) Undefined",exp:"Undefined!"},
        {q:"sin(0°) = ?",opts:["A) 1","B) -1","C) undefined","D) 0"],ans:"D) 0",exp:"sin(0°)=0!"},
        {q:"cosine = ?",opts:["A) opp/hyp","B) hyp/adj","C) opp/adj","D) adj/hyp"],ans:"D) adj/hyp",exp:"cos=adj/hyp!"},
        {q:"In 3-4-5 triangle, sin of angle opp 3?",opts:["A) 4/5","B) 5/3","C) 3/4","D) 3/5"],ans:"D) 3/5",exp:"sin=opp/hyp=3/5!"},
        {q:"tan = ?",opts:["A) adj/opp","B) hyp/adj","C) adj/hyp","D) opp/adj"],ans:"D) opp/adj",exp:"tan=opp/adj!"},
      ],
      medium:[
        {q:"180° in radians?",opts:["A) 2π","B) π/2","C) 3π","D) π"],ans:"D) π",exp:"180°=π!"},
        {q:"opp=3,hyp=5. sin(θ)?",opts:["A) 5/3","B) 4/5","C) 3/4","D) 3/5"],ans:"D) 3/5",exp:"sin=3/5!"},
        {q:"Hyp=10,angle=30°. Opposite?",opts:["A) 4","B) 6","C) 8","D) 5"],ans:"D) 5",exp:"sin30°×10=5!"},
        {q:"π/4 in degrees?",opts:["A) 30°","B) 90°","C) 60°","D) 45°"],ans:"D) 45°",exp:"45°!"},
        {q:"sin(θ)=0.6. cos(θ)?",opts:["A) 0.6","B) 0.75","C) 0.4","D) 0.8"],ans:"D) 0.8",exp:"cos²θ=0.64,cosθ=0.8!"},
        {q:"1+tan²θ = ?",opts:["A) sin²θ","B) cos²θ","C) cosec²θ","D) sec²θ"],ans:"D) sec²θ",exp:"Identity!"},
        {q:"sin(45°) exact?",opts:["A) √3/2","B) 1","C) 1/2","D) √2/2"],ans:"D) √2/2",exp:"√2/2!"},
        {q:"sin(120°) = ?",opts:["A) -1/2","B) -√3/2","C) 1/2","D) √3/2"],ans:"D) √3/2",exp:"sin(60°)=√3/2!"},
        {q:"cos(150°) = ?",opts:["A) √3/2","B) 1/2","C) -1/2","D) -√3/2"],ans:"D) -√3/2",exp:"-cos(30°)=-√3/2!"},
        {q:"sin²θ/cos²θ = ?",opts:["A) cot²θ","B) cos²θ","C) sec²θ","D) tan²θ"],ans:"D) tan²θ",exp:"=tan²θ!"},
        {q:"3π/2 in degrees?",opts:["A) 90°","B) 360°","C) 180°","D) 270°"],ans:"D) 270°",exp:"270°!"},
        {q:"cot(θ) = ?",opts:["A) sin/cos","B) hyp/opp","C) opp/adj","D) cos/sin"],ans:"D) cos/sin",exp:"cot=cos/sin!"},
        {q:"Area triangle sides a,b angle C?",opts:["A) ½ab","B) ab·sinC","C) ½ab·cosC","D) ½ab·sinC"],ans:"D) ½ab·sinC",exp:"½ab sinC!"},
        {q:"adj=4,hyp=5. cos(θ)?",opts:["A) 5/4","B) 3/5","C) 4/3","D) 4/5"],ans:"D) 4/5",exp:"cos=4/5!"},
        {q:"tan(θ)=1. Acute θ?",opts:["A) 30°","B) 60°","C) 90°","D) 45°"],ans:"D) 45°",exp:"tan(45°)=1!"},
      ],
      hard:[
        {q:"sin(2x)=cos(x), 0°≤x≤90°. Solve.",opts:["A) 45°","B) 60°","C) 0°","D) 30°"],ans:"D) 30°",exp:"sinx=½,x=30°!"},
        {q:"sin(75°) exact?",opts:["A) (√6-√2)/4","B) (√3-1)/4","C) (√3+1)/2","D) (√6+√2)/4"],ans:"D) (√6+√2)/4",exp:"sin(45°+30°)=(√6+√2)/4!"},
        {q:"cos²θ-sin²θ = ?",opts:["A) 1","B) sin2θ","C) 2sin²θ-1","D) cos2θ"],ans:"D) cos2θ",exp:"Double angle formula!"},
        {q:"tanA=3/4, A acute. sinA?",opts:["A) 4/5","B) 3/4","C) 4/3","D) 3/5"],ans:"D) 3/5",exp:"hyp=5,sinA=3/5!"},
        {q:"cos(210°) = ?",opts:["A) √3/2","B) 1/2","C) -1/2","D) -√3/2"],ans:"D) -√3/2",exp:"-cos(30°)=-√3/2!"},
        {q:"Amplitude of y=3sin(2x)?",opts:["A) 2","B) π","C) 2π","D) 3"],ans:"D) 3",exp:"Amplitude=|3|=3!"},
        {q:"Period of y=cos(3x)?",opts:["A) 3π","B) π","C) 6π","D) 2π/3"],ans:"D) 2π/3",exp:"Period=2π/3!"},
        {q:"sin3A = ?",opts:["A) 3sinA-4sin³A","B) 3sinA+4sin³A","C) 4sinA-3sin³A","D) sinA(3-sin²A)"],ans:"A) 3sinA-4sin³A",exp:"Triple angle formula!"},
        {q:"sinA=4/5, A obtuse. cosA?",opts:["A) 3/5","B) -3/4","C) 3/4","D) -3/5"],ans:"D) -3/5",exp:"A obtuse,cosA<0!"},
        {q:"Area triangle a=6,b=8,C=30°?",opts:["A) 12","B) 24","C) 6","D) 48"],ans:"A) 12",exp:"½×6×8×sin30°=12!"},
        {q:"General solution sinθ=½?",opts:["A) θ=nπ","B) θ=30°+360°n","C) θ=30°+180°n","D) θ=30°+360°n or 150°+360°n"],ans:"D) θ=30°+360°n or 150°+360°n",exp:"30° and 150°!"},
        {q:"tan(135°) = ?",opts:["A) 1","B) √3","C) 1/√3","D) -1"],ans:"D) -1",exp:"-tan(45°)=-1!"},
        {q:"Cosine rule b=5,c=7,A=60°. Find a.",opts:["A) 4","B) 7","C) 5","D) 6"],ans:"D) 6",exp:"a²=39≈6!"},
        {q:"2cos²θ-cosθ-1=0 (0-360°). Solve.",opts:["A) 0°,120°,240°","B) 60°,300°","C) 60°,180°,300°","D) 120°,240°"],ans:"A) 0°,120°,240°",exp:"cosθ=1→0°; cosθ=-½→120°,240°!"},
        {q:"1-cos2θ = ?",opts:["A) 2cos²θ","B) sin2θ","C) 2sinθcosθ","D) 2sin²θ"],ans:"D) 2sin²θ",exp:"cos2θ=1-2sin²θ!"},
      ],
    },
    Statistics:{
      easy:[
        {q:"Mean of 4,7,9,2,8?",opts:["A) 5","B) 7","C) 4","D) 6"],ans:"D) 6",exp:"30/5=6!"},
        {q:"Median of 3,1,7,5,9?",opts:["A) 7","B) 3","C) 1","D) 5"],ans:"D) 5",exp:"Sorted middle=5!"},
        {q:"Mode of 2,4,4,6,7,4,9?",opts:["A) 6","B) 2","C) 7","D) 4"],ans:"D) 4",exp:"4 appears 3 times!"},
        {q:"Range of 15,8,22,3,17?",opts:["A) 15","B) 25","C) 14","D) 19"],ans:"D) 19",exp:"22-3=19!"},
        {q:"P(rolling 6)?",opts:["A) 1/3","B) 1/4","C) 1/2","D) 1/6"],ans:"D) 1/6",exp:"1/6!"},
        {q:"Median of 10,20,30,40?",opts:["A) 20","B) 30","C) 10","D) 25"],ans:"D) 25",exp:"(20+30)/2=25!"},
        {q:"P(heads)?",opts:["A) 1/4","B) 2","C) 0","D) 1/2"],ans:"D) 1/2",exp:"½!"},
        {q:"10 values, mean=8. Sum?",opts:["A) 18","B) 2.5","C) 40","D) 80"],ans:"D) 80",exp:"8×10=80!"},
        {q:"P(red card from deck)?",opts:["A) 1/4","B) 1/13","C) 3/4","D) 1/2"],ans:"D) 1/2",exp:"26/52=½!"},
        {q:"Most affected by outliers?",opts:["A) Mode","B) Range","C) Median","D) Mean"],ans:"D) Mean",exp:"Mean most sensitive!"},
        {q:"Mean of 5,10,15,20?",opts:["A) 10","B) 15","C) 5","D) 12.5"],ans:"D) 12.5",exp:"50/4=12.5!"},
        {q:"P(odd on a die)?",opts:["A) 1/6","B) 2/3","C) 1/3","D) 1/2"],ans:"D) 1/2",exp:"3/6=½!"},
        {q:"Outlier in 2,3,3,4,4,5,40?",opts:["A) 2","B) 5","C) 3","D) 40"],ans:"D) 40",exp:"40 is far from others!"},
        {q:"Frequency of 4 in 1,4,2,4,3,4,5?",opts:["A) 4","B) 2","C) 4","D) 3"],ans:"D) 3",exp:"4 appears 3 times!"},
        {q:"Always in dataset?",opts:["A) Mean","B) Range","C) Median","D) Mode"],ans:"D) Mode",exp:"Mode is an actual value!"},
      ],
      medium:[
        {q:"P(heads twice)?",opts:["A) 1/2","B) 1/3","C) 3/4","D) 1/4"],ans:"D) 1/4",exp:"½×½=¼!"},
        {q:"3 red,2 blue,5 green. P(red)?",opts:["A) 3/7","B) 1/3","C) 2/5","D) 3/10"],ans:"D) 3/10",exp:"3/10!"},
        {q:"Variance formula?",opts:["A) Σ(x-μ)/n","B) Σ(x-μ)²/n","C) √(Σ(x-μ)²/n)","D) Σx/n"],ans:"B) Σ(x-μ)²/n",exp:"Variance!"},
        {q:"P(not rolling 6)?",opts:["A) 1/6","B) 1","C) 0","D) 5/6"],ans:"D) 5/6",exp:"1-1/6=5/6!"},
        {q:"IQR = ?",opts:["A) Q3-Q1","B) Max-Min","C) Q2-Q1","D) Q3-Q2"],ans:"A) Q3-Q1",exp:"IQR=Q3-Q1!"},
        {q:"P(A∩B), P(A)=0.4,P(B)=0.3 indep?",opts:["A) 0.7","B) 0.1","C) 0.58","D) 0.12"],ans:"D) 0.12",exp:"0.4×0.3=0.12!"},
        {q:"~68% within?",opts:["A) 2 SD","B) 3 SD","C) 4 SD","D) 1 SD"],ans:"D) 1 SD",exp:"68-95-99.7 rule!"},
        {q:"Median of 1,3,5,7,9,11?",opts:["A) 5","B) 7","C) 4","D) 6"],ans:"D) 6",exp:"(5+7)/2=6!"},
        {q:"P(A∪B), P(A)=0.4,P(B)=0.5,P(A∩B)=0.2?",opts:["A) 0.5","B) 0.9","C) 0.4","D) 0.7"],ans:"D) 0.7",exp:"0.4+0.5-0.2=0.7!"},
        {q:"Positive correlation?",opts:["A) One up, other down","B) No relationship","C) Perfect","D) Both increase together"],ans:"D) Both increase together",exp:"As x↑, y↑!"},
        {q:"r=-0.92 means?",opts:["A) Weak positive","B) No correlation","C) Weak negative","D) Strong negative"],ans:"D) Strong negative",exp:"Close to -1!"},
        {q:"Sample mean symbol?",opts:["A) μ","B) σ","C) n","D) x̄"],ans:"D) x̄",exp:"x-bar!"},
        {q:"Cumulative frequency graph?",opts:["A) Histogram","B) Bar chart","C) Pie chart","D) Ogive"],ans:"D) Ogive",exp:"Ogive!"},
        {q:"SD of 2,4,4,4,5,5,7,9?",opts:["A) 4","B) 3","C) 5","D) 2"],ans:"D) 2",exp:"Mean=5,Var=4,SD=2!"},
        {q:"~95% within?",opts:["A) 1 SD","B) 3 SD","C) 4 SD","D) 2 SD"],ans:"D) 2 SD",exp:"68-95-99.7!"},
      ],
      hard:[
        {q:"Variance of 2,4,6,8,10?",opts:["A) 4","B) 10","C) 6","D) 8"],ans:"D) 8",exp:"Mean=6,Var=8!"},
        {q:"P(sum=7 two dice)?",opts:["A) 1/9","B) 7/36","C) 1/12","D) 1/6"],ans:"D) 1/6",exp:"6/36=1/6!"},
        {q:"y=2x+3, predict y when x=5?",opts:["A) 10","B) 8","C) 12","D) 13"],ans:"D) 13",exp:"2(5)+3=13!"},
        {q:"P(at least 1 head in 3 flips)?",opts:["A) 3/8","B) 1/2","C) 5/8","D) 7/8"],ans:"D) 7/8",exp:"1-1/8=7/8!"},
        {q:"C(8,3) = ?",opts:["A) 24","B) 336","C) 168","D) 56"],ans:"D) 56",exp:"8!/(3!5!)=56!"},
        {q:"P(5,3) = ?",opts:["A) 10","B) 15","C) 30","D) 60"],ans:"D) 60",exp:"5×4×3=60!"},
        {q:"E(X): X={1,2,3},P={0.2,0.5,0.3}?",opts:["A) 1.8","B) 2.5","C) 2","D) 2.1"],ans:"D) 2.1",exp:"1×0.2+2×0.5+3×0.3=2.1!"},
        {q:"Variance of 5,5,5,5,5?",opts:["A) 5","B) 25","C) 1","D) 0"],ans:"D) 0",exp:"No spread=0!"},
        {q:"P(A|B)=P(A∩B)/P(B). A∩B=0.12,B=0.3?",opts:["A) 0.4","B) 0.42","C) 0.36","D) 0.4"],ans:"A) 0.4",exp:"0.12/0.3=0.4!"},
        {q:"P(2 aces without replacement)?",opts:["A) 1/169","B) 4/52","C) 1/221","D) 1/52"],ans:"C) 1/221",exp:"(4/52)×(3/51)=1/221!"},
        {q:"Median shown in box plot by?",opts:["A) Left whisker","B) Box left","C) Box right","D) Middle line"],ans:"D) Middle line",exp:"Middle line=median!"},
        {q:"Spearman's rank measures?",opts:["A) Linear correlation","B) Causation","C) Monotonic relationship","D) Normal dist"],ans:"C) Monotonic relationship",exp:"Rank correlation!"},
        {q:"Mean=median=mode means?",opts:["A) Pos skewed","B) Neg skewed","C) Bimodal","D) Symmetric"],ans:"D) Symmetric",exp:"Symmetric distribution!"},
        {q:"C(10,0) = ?",opts:["A) 0","B) 10","C) undefined","D) 1"],ans:"D) 1",exp:"C(n,0)=1 always!"},
        {q:"Binomial n=5,p=0.4. P(X=0)?",opts:["A) 0.4","B) 0.0778","C) 0.6","D) 0.1296"],ans:"B) 0.0778",exp:"0.6⁵≈0.0778!"},
      ],
    },
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function calcLevel(pts) {
  const levels = [
    { min:0,    label:"Beginner",    emoji:"🌱", color:"#94a3b8" },
    { min:500,  label:"Explorer",    emoji:"🔭", color:"#60a5fa" },
    { min:1200, label:"Achiever",    emoji:"⭐", color:"#facc15" },
    { min:2500, label:"Champion",    emoji:"🏆", color:"#fb923c" },
    { min:5000, label:"Math Wizard", emoji:"🧙", color:"#a78bfa" },
  ];
  let cur = levels[0];
  for (const l of levels) { if (pts >= l.min) cur = l; }
  const idx  = levels.indexOf(cur);
  const next = levels[idx + 1];
  const pct  = next ? Math.min(100, ((pts - cur.min) / (next.min - cur.min)) * 100) : 100;
  return { ...cur, next, pct };
}

function getGradeLetter(pct) {
  if (pct >= 95) return { l:"S", c:"#facc15" };
  if (pct >= 80) return { l:"A", c:"#22c55e" };
  if (pct >= 65) return { l:"B", c:"#60a5fa" };
  if (pct >= 50) return { l:"C", c:"#facc15" };
  return              { l:"D", c:"#f87171" };
}

const DIFF_COLOR = { easy:"#22c55e", medium:"#facc15", hard:"#f87171" };

const S = (extra={}) => ({
  background:"rgba(255,255,255,0.06)",
  border:"1px solid rgba(255,255,255,0.1)",
  borderRadius:20,
  padding:"20px 18px",
  ...extra,
});

// ─────────────────────────────────────────────────────────────────────────────
// SMALL UI COMPONENTS
// ─────────────────────────────────────────────────────────────────────────────
function Radial({ pct, color, size=64, stroke=6 }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div style={{ position:"relative", width:size, height:size }}>
      <svg width={size} height={size} style={{ transform:"rotate(-90deg)" }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={stroke}/>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={stroke}
          strokeDasharray={`${c*(pct/100)} ${c}`} strokeLinecap="round"/>
      </svg>
      <div style={{ position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center" }}>
        <span style={{ fontSize:".75rem", fontWeight:800, color }}>{Math.round(pct)}%</span>
      </div>
    </div>
  );
}

function Badge({ emoji, label, earned }) {
  return (
    <div style={{ textAlign:"center", opacity:earned?1:0.3, filter:earned?"none":"grayscale(1)" }}>
      <div style={{ fontSize:"1.6rem", background:"rgba(255,255,255,0.06)", borderRadius:12,
        width:48, height:48, display:"flex", alignItems:"center", justifyContent:"center",
        margin:"0 auto 4px", border:earned?"2px solid rgba(255,255,255,0.2)":"2px solid transparent" }}>
        {emoji}
      </div>
      <div style={{ fontSize:".6rem", color:earned?"#cbd5e1":"#475569", lineHeight:1.3 }}>{label}</div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@600;700;800;900&display=swap');
  @keyframes pop    { from{transform:scale(.85);opacity:0} to{transform:scale(1);opacity:1} }
  @keyframes bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
  @keyframes pulse  { 0%,100%{opacity:1} 50%{opacity:.4} }
  .pop { animation:pop .3s ease both }
  .bounce { animation:bounce 2s infinite }
  .pulse { animation:pulse 1s infinite }
  .btn { cursor:pointer;border:none;font-family:inherit;transition:transform .15s,box-shadow .15s }
  .btn:hover:not(:disabled) { transform:scale(1.03);box-shadow:0 4px 20px rgba(0,0,0,.3) }
  .btn:disabled { cursor:default;opacity:.6 }
  .tab { cursor:pointer;padding:8px 14px;border-radius:10px;font-weight:700;font-size:.8rem;
         transition:all .2s;border:none;font-family:inherit }
`;

// ─────────────────────────────────────────────────────────────────────────────
// MAIN APP
// ─────────────────────────────────────────────────────────────────────────────
const INITIAL_STUDENTS = [
  { id:1, name:"Alex Johnson", grade:"6-8",  avatar:"🧑", color:"#4ECDC4", sessions:[], joined:"2025-01-01" },
  { id:2, name:"Sara Williams",grade:"9-12", avatar:"👧", color:"#A78BFA", sessions:[], joined:"2025-01-01" },
];

export default function App() {
  // ── global state ──────────────────────────────────────────────────────
  const [students,   setStudents]   = useState(INITIAL_STUDENTS);
  const [activeId,   setActiveId]   = useState(null);
  const [screen,     setScreen]     = useState("profiles"); // profiles | home | grade | topic | difficulty | quiz | result | progress | edit | addProfile

  // ── profile form ──────────────────────────────────────────────────────
  const [editForm, setEditForm] = useState({});
  const [newForm,  setNewForm]  = useState({ name:"", grade:"K-2", avatar:"🧒", color:"#4ECDC4" });

  // ── quiz state ────────────────────────────────────────────────────────
  const [grade,      setGrade]      = useState(null);
  const [topic,      setTopic]      = useState(null);
  const [diff,       setDiff]       = useState(null);
  const [questions,  setQuestions]  = useState([]);
  const [qIdx,       setQIdx]       = useState(0);
  const [score,      setScore]      = useState(0);
  const [points,     setPoints]     = useState(0);
  const [streak,     setStreak]     = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [skipped,    setSkipped]    = useState(0);
  const [selected,   setSelected]   = useState(null);
  const [isCorrect,  setIsCorrect]  = useState(null);
  const [timeLeft,   setTimeLeft]   = useState(null);
  const [paused,     setPaused]     = useState(false);
  const [progressTab,setProgressTab]= useState("overview");

  // saved mid-quiz state per student (also persisted to storage)
  const [savedQuizzes, setSavedQuizzes] = useState({});
  // student sessions persisted to storage
  const [storageReady, setStorageReady] = useState(false);

  const timerRef  = useRef(null);
  const pausedRef = useRef(false);

  // ── Load persisted data on mount ──────────────────────────────────────
  useEffect(() => {
    async function load() {
      try {
        // Load students (sessions)
        const sRes = await window.storage.get("mq:students");
        if (sRes) {
          const saved = JSON.parse(sRes.value);
          if (Array.isArray(saved) && saved.length > 0) setStudents(saved);
        }
        // Load saved (in-progress) quizzes
        const qRes = await window.storage.get("mq:savedQuizzes");
        if (qRes) {
          const saved = JSON.parse(qRes.value);
          if (saved && typeof saved === "object") setSavedQuizzes(saved);
        }
      } catch(e) { /* first run — nothing saved yet */ }
      setStorageReady(true);
    }
    load();
  }, []);

  // ── Persist students whenever sessions change ─────────────────────────
  useEffect(() => {
    if (!storageReady) return;
    window.storage.set("mq:students", JSON.stringify(students)).catch(()=>{});
  }, [students, storageReady]);

  // ── Persist savedQuizzes whenever they change ─────────────────────────
  useEffect(() => {
    if (!storageReady) return;
    window.storage.set("mq:savedQuizzes", JSON.stringify(savedQuizzes)).catch(()=>{});
  }, [savedQuizzes, storageReady]);

  const student = students.find(s => s.id === activeId);
  const accent  = student?.color || "#4ECDC4";
  const diffM   = DIFF_META[diff] || {};

  // ── derived student stats ─────────────────────────────────────────────
  function calcStats(s) {
    if (!s || !s.sessions.length) return { sessCount:0, total:0, avgAcc:0, bestStr:0, streak:0, topics:[], diffBreak:{easy:0,medium:0,hard:0} };
    const sess = s.sessions;
    const total = sess.reduce((a,b)=>a+b.points,0);
    const avgAcc = sess.reduce((a,b)=>a+(b.score/b.total)*100,0)/sess.length;
    const bestStr = Math.max(...sess.map(s=>s.streak));
    const topicMap = {};
    sess.forEach(s=>{
      if(!topicMap[s.topic]) topicMap[s.topic]={correct:0,total:0,count:0};
      topicMap[s.topic].correct+=s.score;
      topicMap[s.topic].total+=s.total;
      topicMap[s.topic].count+=1;
    });
    const topics = Object.entries(topicMap).map(([t,v])=>({
      topic:t, acc:Math.round((v.correct/v.total)*100), count:v.count
    })).sort((a,b)=>b.acc-a.acc);
    const dates=[...new Set(sess.map(s=>s.date))].sort().reverse();
    let streak=0; let cur=new Date(); cur.setHours(0,0,0,0);
    for(const d of dates){
      const dd=new Date(d); dd.setHours(0,0,0,0);
      if((cur-dd)/86400000<=1){streak++;cur=dd;}else break;
    }
    const diffBreak={easy:0,medium:0,hard:0};
    sess.forEach(s=>{diffBreak[s.difficulty]=(diffBreak[s.difficulty]||0)+1;});
    return{sessCount:sess.length,total,avgAcc,bestStr,streak,topics,weakest:[...topics].sort((a,b)=>a.acc-b.acc)[0],level:calcLevel(total),diffBreak};
  }

  function getBadges(s, st) {
    return [
      {emoji:"🎯",label:"First Quiz",   earned:st.sessCount>=1},
      {emoji:"🔥",label:"3x Streak",   earned:st.bestStr>=3},
      {emoji:"⭐",label:"Perfect Score",earned:s.sessions.some(q=>q.score===q.total)},
      {emoji:"🧠",label:"10 Quizzes",  earned:st.sessCount>=10},
      {emoji:"💎",label:"Hard Mode",   earned:s.sessions.some(q=>q.difficulty==="hard")},
      {emoji:"🏆",label:"500 Points",  earned:st.total>=500},
      {emoji:"📅",label:"3-Day Streak",earned:st.streak>=3},
      {emoji:"🌟",label:"90% Accuracy",earned:st.avgAcc>=90},
    ];
  }

  // ── timer ─────────────────────────────────────────────────────────────
  function startTimer(secs) {
    if (timerRef.current) clearInterval(timerRef.current);
    setTimeLeft(secs);
    pausedRef.current = false;
    timerRef.current = setInterval(() => {
      if (pausedRef.current) return;
      setTimeLeft(prev => {
        if (prev <= 1) { clearInterval(timerRef.current); handleTimeout(); return 0; }
        return prev - 1;
      });
    }, 1000);
  }

  function togglePause() {
    const next = !paused;
    pausedRef.current = next;
    setPaused(next);
  }

  function handleTimeout() {
    setSelected("__timeout__");
    setIsCorrect(false);
    setStreak(0);
  }

  function handleSkip() {
    if (selected || paused) return;
    if (timerRef.current) clearInterval(timerRef.current);
    setSkipped(s => s+1);
    setStreak(0);
    setSelected("__skip__");
    setIsCorrect(false);
  }

  function handleAnswer(opt) {
    if (selected) return;
    if (timerRef.current) clearInterval(timerRef.current);
    setSelected(opt);
    const correct = opt === questions[qIdx].ans;
    setIsCorrect(correct);
    const ns = correct ? streak+1 : 0;
    setBestStreak(b => Math.max(b,ns));
    setStreak(ns);
    if (correct) {
      setScore(s=>s+1);
      setPoints(p=>p+Math.round(diffM.pts*(ns>=3?1.5:1)));
    }
  }

  function nextQuestion() {
    if (timerRef.current) clearInterval(timerRef.current);
    if (qIdx+1 >= TOTAL) {
      // save session
      const session = {
        id: Date.now(), grade, topic, difficulty:diff,
        score, total:TOTAL, points, streak:bestStreak,
        date: new Date().toISOString().slice(0,10),
        duration: diffM.time * TOTAL,
      };
      setStudents(prev => prev.map(s =>
        s.id === activeId ? { ...s, sessions:[...s.sessions, session] } : s
      ));
      setScreen("result");
      return;
    }
    setQIdx(i=>i+1);
    setSelected(null);
    setIsCorrect(null);
    startTimer(diffM.time);
  }

  function shuffleOptions(q) {
    // Extract raw text without any label prefix
    const correctRaw = q.ans.replace(/^[A-D]\)\s*/, "").trim();
    const allRaw = q.opts.map(o => o.replace(/^[A-D]\)\s*/, "").trim());

    // Fisher-Yates shuffle on raw options
    for (let i = allRaw.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [allRaw[i], allRaw[j]] = [allRaw[j], allRaw[i]];
    }

    // Re-attach labels A) B) C) D)
    const labels = ["A) ", "B) ", "C) ", "D) "];
    const newOpts = allRaw.map((text, i) => labels[i] + text);

    // Find the new label for the correct answer
    const correctIdx = allRaw.findIndex(r => r === correctRaw);
    const newAns = newOpts[correctIdx];

    return { ...q, opts: newOpts, ans: newAns };
  }

  function beginQuiz(g, t, d) {
    const pool = BANK[g]?.[t]?.[d] || [];
    const list = shuffle(pool).slice(0, TOTAL).map(shuffleOptions);
    setGrade(g); setTopic(t); setDiff(d);
    setQuestions(list);
    setQIdx(0); setScore(0); setPoints(0);
    setStreak(0); setBestStreak(0); setSkipped(0);
    setSelected(null); setIsCorrect(null);
    setPaused(false);
    clearSavedQuiz(activeId); // fresh quiz clears any saved state
    setScreen("quiz");
    setTimeout(() => startTimer(DIFF_META[d].time), 100);
  }

  function getResultGrade() {
    const p=(score/TOTAL)*100;
    if(p>=100) return{label:"S",msg:"Perfect! Legendary! 🏆",color:"#facc15"};
    if(p>=80)  return{label:"A",msg:"Excellent! 🌟",color:"#22c55e"};
    if(p>=60)  return{label:"B",msg:"Great job! 👍",color:"#60a5fa"};
    if(p>=40)  return{label:"C",msg:"Good effort! 💪",color:"#facc15"};
    return          {label:"D",msg:"Keep practising! 📚",color:"#f87171"};
  }

  const timerPct   = timeLeft!=null ? (timeLeft/diffM.time)*100 : 100;
  const timerColor = timerPct>50?"#22c55e":timerPct>25?"#facc15":"#f87171";
  const q          = questions[qIdx];

  // ── NAV helper ────────────────────────────────────────────────────────
  // Save current quiz progress for this student
  function saveQuizProgress() {
    if (!activeId || questions.length === 0 || selected !== null) return; // don't save if already answered
    setSavedQuizzes(prev => ({
      ...prev,
      [activeId]: { grade, topic, diff, questions, qIdx, score, points, streak, bestStreak, skipped }
    }));
  }

  // Restore a saved quiz
  function resumeSavedQuiz(sid) {
    const saved = savedQuizzes[sid];
    if (!saved) return;
    setGrade(saved.grade); setTopic(saved.topic); setDiff(saved.diff);
    setQuestions(saved.questions); setQIdx(saved.qIdx);
    setScore(saved.score); setPoints(saved.points);
    setStreak(saved.streak); setBestStreak(saved.bestStreak);
    setSkipped(saved.skipped);
    setSelected(null); setIsCorrect(null);
    setPaused(false);
    setScreen("quiz");
    setTimeout(() => startTimer(DIFF_META[saved.diff].time), 100);
  }

  // Clear saved quiz for student (after completion or abandon)
  function clearSavedQuiz(sid) {
    setSavedQuizzes(prev => { const n={...prev}; delete n[sid]; return n; });
  }

  function goHome() {
    if (timerRef.current) clearInterval(timerRef.current);
    // Save quiz state if mid-quiz
    if (screen === "quiz" && questions.length > 0 && qIdx < TOTAL) {
      saveQuizProgress();
    }
    setPaused(false);
    setScreen("home");
  }

  // ─────────────────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────────────────
  const wrap = {
    minHeight:"100vh",
    background:"linear-gradient(135deg,#0f172a,#1e293b)",
    fontFamily:"'Nunito',sans-serif",
    color:"#f1f5f9",
    padding:16,
  };

  // ── PROFILE SELECT ────────────────────────────────────────────────────
  if (screen === "profiles") return (
    <div style={wrap}>
      <style>{CSS}</style>
      <div style={{ textAlign:"center", marginBottom:20 }}>
        <div className="bounce" style={{ fontSize:"2.5rem" }}>🧮</div>
        <h1 style={{ fontWeight:900, fontSize:"1.6rem", margin:"6px 0 2px" }}>
          <span style={{ color:"#facc15" }}>Math</span><span style={{ color:"#4ECDC4" }}> Quest</span>
        </h1>
        <p style={{ color:"#64748b", fontSize:".85rem" }}>Who's learning today?</p>
      </div>

      <div style={{ maxWidth:440, margin:"0 auto" }}>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:12 }}>
          {students.map((s,i) => {
            const st = calcStats(s);
            const lv = st.level || {};
            return (
              <div key={s.id} className="btn pop" onClick={()=>{ setActiveId(s.id); setScreen("home"); }}
                style={{ ...S(), cursor:"pointer", textAlign:"center", animationDelay:`${i*0.08}s`,
                  border:`2px solid ${s.color}44`, background:`${s.color}12` }}>
                <div style={{ fontSize:"2.2rem", marginBottom:4 }}>{s.avatar}</div>
                <div style={{ fontWeight:900, fontSize:".95rem" }}>{s.name}</div>
                <div style={{ fontSize:".72rem", color:s.color, fontWeight:700, marginTop:2 }}>Grade {s.grade}</div>
                <div style={{ fontSize:".68rem", color:"#64748b", marginTop:4 }}>
                  {lv.emoji} {lv.label || "Beginner"} · {st.total} pts
                </div>
                {st.streak>0&&<div style={{ marginTop:6,fontSize:".68rem",color:"#fb923c",fontWeight:700 }}>🔥 {st.streak}d streak</div>}
                {savedQuizzes[s.id]&&(
                  <div style={{ marginTop:6,fontSize:".68rem",color:"#fb923c",fontWeight:700,
                    background:"#fb923c18",borderRadius:8,padding:"3px 8px",display:"inline-block" }}>
                    ⏸️ Quiz in progress
                  </div>
                )}
              </div>
            );
          })}
          <div className="btn" onClick={()=>setScreen("addProfile")}
            style={{ ...S(), cursor:"pointer", textAlign:"center", display:"flex",
              flexDirection:"column", alignItems:"center", justifyContent:"center", gap:6,
              border:"2px dashed rgba(255,255,255,0.15)", minHeight:120 }}>
            <div style={{ fontSize:"1.8rem", color:"#475569" }}>➕</div>
            <div style={{ fontSize:".82rem", color:"#475569", fontWeight:700 }}>Add Profile</div>
          </div>
        </div>
      </div>
    </div>
  );

  // ── ADD PROFILE ───────────────────────────────────────────────────────
  if (screen === "addProfile") return (
    <div style={wrap}>
      <style>{CSS}</style>
      <div style={{ maxWidth:380, margin:"0 auto" }}>
        <button className="btn" onClick={()=>setScreen("profiles")}
          style={{ marginBottom:16, background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.1)",
            borderRadius:10, padding:"6px 14px", color:"#94a3b8", fontSize:".82rem" }}>← Back</button>
        <div className="pop" style={{ ...S() }}>
          <h3 style={{ margin:"0 0 16px", fontWeight:900 }}>New Student Profile</h3>
          {[["Name","name","text","Enter name"],["Grade","grade","select",null]].map(([lbl,key,type,ph])=>(
            <div key={key} style={{ marginBottom:12 }}>
              <div style={{ fontSize:".8rem", color:"#94a3b8", marginBottom:4 }}>{lbl}</div>
              {type==="select"
                ? <select value={newForm[key]} onChange={e=>setNewForm(p=>({...p,[key]:e.target.value}))}
                    style={{ width:"100%",padding:"10px 12px",borderRadius:10,background:"#1e293b",
                      border:"1px solid rgba(255,255,255,0.15)",color:"#f1f5f9",fontFamily:"inherit",fontSize:".9rem" }}>
                    {GRADES.map(g=><option key={g} value={g}>Grade {g}</option>)}
                  </select>
                : <input value={newForm[key]} onChange={e=>setNewForm(p=>({...p,[key]:e.target.value}))}
                    placeholder={ph} style={{ width:"100%",padding:"10px 12px",borderRadius:10,boxSizing:"border-box",
                      background:"rgba(255,255,255,0.07)",border:"1px solid rgba(255,255,255,0.15)",
                      color:"#f1f5f9",fontFamily:"inherit",fontSize:".9rem",outline:"none" }}/>
              }
            </div>
          ))}
          <div style={{ marginBottom:14 }}>
            <div style={{ fontSize:".8rem", color:"#94a3b8", marginBottom:6 }}>Avatar</div>
            <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
              {AVATARS.map(a=>(
                <div key={a} onClick={()=>setNewForm(p=>({...p,avatar:a}))}
                  style={{ fontSize:"1.4rem",cursor:"pointer",padding:6,borderRadius:8,
                    background:newForm.avatar===a?"rgba(255,255,255,0.15)":"transparent",
                    border:newForm.avatar===a?"2px solid #4ECDC4":"2px solid transparent" }}>{a}</div>
              ))}
            </div>
          </div>
          <button className="btn" onClick={()=>{
            if(!newForm.name.trim()) return;
            const id=Date.now();
            setStudents(prev=>[...prev,{id,sessions:[],joined:new Date().toISOString().slice(0,10),...newForm}]);
            setNewForm({name:"",grade:"K-2",avatar:"🧒",color:"#4ECDC4"});
            setScreen("profiles");
          }} style={{ width:"100%",padding:11,borderRadius:12,fontWeight:800,fontSize:".9rem",
            color:"#fff",background:"linear-gradient(135deg,#4ECDC4,#6366f1)" }}>
            Create Profile
          </button>
        </div>
      </div>
    </div>
  );

  if (!student) return null;
  const gradeM = GRADE_META.find(g=>g.id===grade);

  // ── HOME (student hub) ────────────────────────────────────────────────
  if (screen === "home") {
    const st  = calcStats(student);
    const lv  = st.level || {};
    return (
      <div style={wrap}>
        <style>{CSS}</style>
        {/* top bar */}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:16 }}>
          <button className="btn" onClick={()=>setScreen("profiles")}
            style={{ background:"rgba(255,255,255,0.07)",border:"1px solid rgba(255,255,255,0.1)",
              borderRadius:10,padding:"6px 12px",color:"#94a3b8",fontSize:".82rem" }}>← Profiles</button>
          <span style={{ fontWeight:900 }}>
            <span style={{ color:"#facc15" }}>Math</span><span style={{ color:accent }}> Quest</span>
          </span>
          <button className="btn" onClick={()=>setScreen("progress")}
            style={{ background:`${accent}22`,border:`1px solid ${accent}44`,
              borderRadius:10,padding:"6px 12px",color:accent,fontSize:".82rem",fontWeight:700 }}>
            📊 Progress
          </button>
        </div>

        {/* profile card */}
        <div className="pop" style={{ ...S({ marginBottom:14, background:`${accent}12`, border:`2px solid ${accent}33` }),
          display:"flex", alignItems:"center", gap:14 }}>
          <div style={{ fontSize:"2.8rem",background:"rgba(255,255,255,0.08)",borderRadius:16,
            width:64,height:64,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
            {student.avatar}
          </div>
          <div style={{ flex:1 }}>
            <div style={{ fontWeight:900, fontSize:"1.1rem" }}>Hey, {student.name}! 👋</div>
            <div style={{ color:accent, fontSize:".78rem", fontWeight:700, marginTop:2 }}>Grade {student.grade}</div>
            <div style={{ marginTop:8 }}>
              <div style={{ display:"flex",justifyContent:"space-between",fontSize:".68rem",color:"#64748b",marginBottom:4 }}>
                <span>{lv.emoji} {lv.label}</span>
                <span>{st.total} / {lv.next?.min||"MAX"} pts</span>
              </div>
              <div style={{ background:"rgba(255,255,255,0.08)",borderRadius:99,height:7,overflow:"hidden" }}>
                <div style={{ width:`${lv.pct||0}%`,height:"100%",background:lv.color,borderRadius:99,transition:"width .8s" }}/>
              </div>
            </div>
          </div>
        </div>

        {/* quick stats */}
        <div style={{ display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,marginBottom:14 }}>
          {[
            {icon:"📝",label:"Quizzes",  val:st.sessCount},
            {icon:"🎯",label:"Accuracy", val:st.avgAcc?`${Math.round(st.avgAcc)}%`:"—"},
            {icon:"🔥",label:"Streak",   val:`${st.streak}d`},
            {icon:"🏆",label:"Points",   val:st.total},
          ].map(s=>(
            <div key={s.label} style={{ ...S({padding:"10px 6px"}),textAlign:"center" }}>
              <div style={{ fontSize:"1.1rem" }}>{s.icon}</div>
              <div style={{ fontWeight:900,fontSize:".9rem",margin:"3px 0 2px" }}>{s.val}</div>
              <div style={{ fontSize:".6rem",color:"#64748b" }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Resume banner — shown if there's a saved quiz for this student */}
        {savedQuizzes[activeId] && (() => {
          const sv = savedQuizzes[activeId];
          return (
            <div className="pop" style={{ ...S({marginBottom:12, background:"#fb923c14", border:"2px solid #fb923c44"}),
              display:"flex", alignItems:"center", gap:12 }}>
              <div style={{ fontSize:"2rem" }}>⏸️</div>
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:900, fontSize:".9rem", color:"#fb923c" }}>Quiz In Progress</div>
                <div style={{ fontSize:".75rem", color:"#94a3b8", marginTop:2 }}>
                  {sv.topic} · {sv.diff} · Q{sv.qIdx+1}/{TOTAL} · {sv.score} correct so far
                </div>
              </div>
              <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
                <button className="btn" onClick={()=>resumeSavedQuiz(activeId)}
                  style={{ padding:"7px 14px", borderRadius:10, fontWeight:800, fontSize:".8rem",
                    fontFamily:"inherit", color:"#fff", background:"#fb923c" }}>
                  ▶ Resume
                </button>
                <button className="btn" onClick={()=>clearSavedQuiz(activeId)}
                  style={{ padding:"5px 14px", borderRadius:10, fontWeight:600, fontSize:".75rem",
                    fontFamily:"inherit", color:"#64748b", background:"rgba(255,255,255,0.06)",
                    border:"1px solid rgba(255,255,255,0.1)" }}>
                  Discard
                </button>
              </div>
            </div>
          );
        })()}

        {/* start quiz CTA */}
        <button className="btn pop" onClick={()=>setScreen("grade")}
          style={{ width:"100%",padding:18,borderRadius:18,fontWeight:900,fontSize:"1.15rem",
            fontFamily:"inherit",color:"#fff",
            background:`linear-gradient(135deg,${accent},#6366f1)`,marginBottom:12 }}>
          🚀 {savedQuizzes[activeId] ? "Start New Quiz" : "Start a Quiz"}
        </button>

        {/* recent activity */}
        {student.sessions.length>0&&(
          <div style={{ ...S() }}>
            <div style={{ fontWeight:800,marginBottom:10,fontSize:".88rem" }}>📋 Recent Activity</div>
            {[...student.sessions].reverse().slice(0,3).map((s,i)=>{
              const pct=Math.round((s.score/s.total)*100);
              const g=getGradeLetter(pct);
              return(
                <div key={i} style={{ display:"flex",alignItems:"center",gap:10,
                  padding:"8px 0",borderBottom:i<2?"1px solid rgba(255,255,255,0.06)":"none" }}>
                  <div style={{ width:36,height:36,borderRadius:10,display:"flex",alignItems:"center",
                    justifyContent:"center",fontWeight:900,fontSize:"1rem",
                    background:`${g.c}22`,color:g.c,flexShrink:0 }}>{g.l}</div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontWeight:700,fontSize:".85rem" }}>{s.topic}</div>
                    <div style={{ fontSize:".7rem",color:"#64748b" }}>
                      {s.score}/{s.total} · <span style={{ color:DIFF_COLOR[s.difficulty] }}>{s.difficulty}</span> · {new Date(s.date).toLocaleDateString("en-GB",{day:"numeric",month:"short"})}
                    </div>
                  </div>
                  <div style={{ fontWeight:800,color:accent,fontSize:".85rem" }}>+{s.points}pts</div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // ── GRADE SELECT ──────────────────────────────────────────────────────
  if (screen === "grade") return (
    <div style={wrap}>
      <style>{CSS}</style>
      <div style={{ maxWidth:440,margin:"0 auto" }}>
        <div style={{ display:"flex",alignItems:"center",gap:10,marginBottom:18 }}>
          <button className="btn" onClick={goHome}
            style={{ background:"rgba(255,255,255,0.07)",border:"1px solid rgba(255,255,255,0.1)",
              borderRadius:10,padding:"6px 12px",color:"#94a3b8",fontSize:".82rem" }}>← Home</button>
          <span style={{ fontWeight:900,flex:1,textAlign:"center" }}>📚 Select Grade</span>
        </div>
        <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
          {GRADE_META.map(g=>(
            <div key={g.id} className="btn pop" onClick={()=>{setGrade(g.id);setScreen("topic");}}
              style={{ ...S({cursor:"pointer",textAlign:"center",border:`2px solid ${g.color}55`,background:`${g.color}15`}) }}>
              <div style={{ fontSize:"2rem" }}>{g.emoji}</div>
              <div style={{ fontWeight:900,color:g.color,fontSize:"1.05rem" }}>{g.id}</div>
              <div style={{ fontSize:".7rem",color:"#94a3b8",marginTop:2 }}>{g.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // ── TOPIC SELECT ──────────────────────────────────────────────────────
  if (screen === "topic") return (
    <div style={wrap}>
      <style>{CSS}</style>
      <div style={{ maxWidth:420,margin:"0 auto" }}>
        <div style={{ display:"flex",alignItems:"center",gap:10,marginBottom:18 }}>
          <button className="btn" onClick={()=>setScreen("grade")}
            style={{ background:"rgba(255,255,255,0.07)",border:"1px solid rgba(255,255,255,0.1)",
              borderRadius:10,padding:"6px 12px",color:"#94a3b8",fontSize:".82rem" }}>← Back</button>
          <span style={{ fontWeight:900,flex:1,textAlign:"center" }}>{gradeM?.emoji} Grade {grade}</span>
        </div>
        <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
          {(TOPICS[grade]||[]).map(t=>(
            <button key={t} className="btn" onClick={()=>{setTopic(t);setScreen("difficulty");}}
              style={{ padding:"14px 18px",borderRadius:14,fontWeight:700,fontSize:"1rem",
                fontFamily:"inherit",color:"#f1f5f9",textAlign:"left",
                background:`${accent}18`,border:`2px solid ${accent}33`,
                display:"flex",justifyContent:"space-between",alignItems:"center" }}>
              <span>📐 {t}</span><span style={{ color:accent }}>→</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  // ── DIFFICULTY SELECT ─────────────────────────────────────────────────
  if (screen === "difficulty") return (
    <div style={wrap}>
      <style>{CSS}</style>
      <div style={{ maxWidth:420,margin:"0 auto" }}>
        <div style={{ display:"flex",alignItems:"center",gap:10,marginBottom:16 }}>
          <button className="btn" onClick={()=>setScreen("topic")}
            style={{ background:"rgba(255,255,255,0.07)",border:"1px solid rgba(255,255,255,0.1)",
              borderRadius:10,padding:"6px 12px",color:"#94a3b8",fontSize:".82rem" }}>← Back</button>
          <span style={{ fontWeight:900,flex:1,textAlign:"center" }}>⚔️ {topic}</span>
        </div>
        <div style={{ display:"flex",flexDirection:"column",gap:12 }}>
          {Object.entries(DIFF_META).map(([key,dm])=>(
            <button key={key} className="btn" onClick={()=>beginQuiz(grade,topic,key)}
              style={{ padding:"18px 20px",borderRadius:16,fontFamily:"inherit",color:"#f1f5f9",
                background:`${dm.color}18`,border:`2px solid ${dm.color}55`,
                display:"flex",justifyContent:"space-between",alignItems:"center" }}>
              <div style={{ textAlign:"left" }}>
                <div style={{ fontWeight:900,fontSize:"1.1rem",color:dm.color }}>{dm.emoji} {dm.label}</div>
                <div style={{ fontSize:".75rem",color:"#94a3b8",marginTop:2 }}>{dm.time}s per question</div>
              </div>
              <div style={{ textAlign:"right" }}>
                <div style={{ fontWeight:800,color:dm.color,fontSize:".9rem" }}>+{dm.pts} pts</div>
                <div style={{ fontSize:".7rem",color:"#475569" }}>per correct</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  // ── QUIZ ──────────────────────────────────────────────────────────────
  if (screen === "quiz" && q) return (
    <div style={wrap}>
      <style>{CSS}</style>
      <div style={{ maxWidth:520,margin:"0 auto" }}>

        {/* Pause Overlay */}
        {paused&&(
          <div style={{ position:"fixed",inset:0,background:"rgba(0,0,0,0.92)",zIndex:9999,
            display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:14,padding:24,
            pointerEvents:"all" }}>
            <div style={{ fontSize:"3rem" }}>⏸️</div>
            <h2 style={{ fontWeight:900,fontSize:"1.4rem",margin:0 }}>Quiz Paused</h2>
            <p style={{ color:"#94a3b8",margin:0,textAlign:"center" }}>What would you like to do?</p>
            <div style={{ display:"flex",gap:10,margin:"4px 0" }}>
              {[{icon:"❓",label:`Q${qIdx+1}/${TOTAL}`},{icon:"✅",label:`${score} correct`},{icon:"🏆",label:`${points}pts`}]
                .map(s=>(
                  <div key={s.label} style={{ background:"rgba(255,255,255,0.07)",borderRadius:10,
                    padding:"8px 12px",textAlign:"center",border:"1px solid rgba(255,255,255,0.1)" }}>
                    <div style={{ fontSize:"1rem" }}>{s.icon}</div>
                    <div style={{ fontSize:".72rem",color:"#94a3b8",marginTop:2,fontWeight:700 }}>{s.label}</div>
                  </div>
                ))}
            </div>
            <div style={{ display:"flex",flexDirection:"column",gap:10,width:"100%",maxWidth:300,zIndex:10000 }}>
              <button className="btn" onClick={togglePause}
                style={{ padding:13,borderRadius:14,fontWeight:800,fontSize:"1rem",
                  fontFamily:"inherit",color:"#fff",background:`linear-gradient(135deg,${accent},#6366f1)` }}>
                ▶ Resume Quiz
              </button>
              <button className="btn" onClick={()=>{setPaused(false);beginQuiz(grade,topic,diff);}}
                style={{ padding:13,borderRadius:14,fontWeight:700,fontSize:"1rem",
                  fontFamily:"inherit",color:"#f1f5f9",background:"rgba(255,255,255,0.08)",border:"1px solid rgba(255,255,255,0.15)" }}>
                🔄 Restart This Quiz
              </button>
              <button className="btn" onClick={()=>{if(timerRef.current)clearInterval(timerRef.current);setPaused(false);setScreen("difficulty");}}
                style={{ padding:13,borderRadius:14,fontWeight:700,fontSize:"1rem",
                  fontFamily:"inherit",color:"#f1f5f9",background:"rgba(255,255,255,0.08)",border:"1px solid rgba(255,255,255,0.15)" }}>
                ⚔️ Change Difficulty
              </button>
              <button className="btn" onClick={()=>{if(timerRef.current)clearInterval(timerRef.current);setPaused(false);setScreen("topic");}}
                style={{ padding:13,borderRadius:14,fontWeight:700,fontSize:"1rem",
                  fontFamily:"inherit",color:"#f1f5f9",background:"rgba(255,255,255,0.08)",border:"1px solid rgba(255,255,255,0.15)" }}>
                📚 New Topic
              </button>
              <button className="btn" onClick={() => {
                  if (timerRef.current) clearInterval(timerRef.current);
                  const data = { grade, topic, diff, questions, qIdx, score, points, streak, bestStreak, skipped };
                  setSavedQuizzes(prev => {
                    const next = { ...prev, [activeId]: data };
                    window.storage.set("mq:savedQuizzes", JSON.stringify(next)).catch(()=>{});
                    return next;
                  });
                  setPaused(false);
                  setScreen("home");
                }}
                style={{ padding:11,borderRadius:14,fontWeight:600,fontSize:".88rem",
                  fontFamily:"inherit",color:"#fff",background:"#ef444433",border:"1px solid #ef444466",
                  cursor:"pointer" }}>
                🏠 Exit to Home
              </button>
            </div>
          </div>
        )}

        {/* Status */}
        <div style={{ display:"flex",gap:8,marginBottom:8,alignItems:"center",flexWrap:"wrap" }}>
          <span style={{ background:`${diffM.color}22`,borderRadius:8,padding:"3px 10px",
            fontSize:".78rem",fontWeight:800,color:diffM.color }}>{diffM.emoji} {diffM.label}</span>
          <span style={{ background:"rgba(255,255,255,0.08)",borderRadius:8,padding:"3px 10px",
            fontSize:".78rem",fontWeight:700 }}>❓ {qIdx+1}/{TOTAL}</span>
          <span style={{ background:"#22c55e22",borderRadius:8,padding:"3px 10px",
            fontSize:".78rem",fontWeight:700,color:"#4ade80" }}>🏆 {points}pts</span>
          {streak>=3&&<span style={{ background:"#f9731633",borderRadius:8,padding:"3px 10px",
            fontSize:".78rem",fontWeight:900,color:"#fb923c" }}>🔥 {streak}x</span>}
          <button className="btn" onClick={togglePause}
            style={{ marginLeft:"auto",padding:"3px 12px",borderRadius:8,fontSize:".78rem",
              fontWeight:700,fontFamily:"inherit",color:"#94a3b8",
              background:"rgba(255,255,255,0.08)",border:"1px solid rgba(255,255,255,0.12)" }}>
            ⏸ Pause
          </button>
        </div>

        {/* Progress bar */}
        <div style={{ background:"#1e293b",borderRadius:99,height:6,overflow:"hidden",marginBottom:8 }}>
          <div style={{ width:`${(qIdx/TOTAL)*100}%`,height:"100%",background:accent,borderRadius:99,transition:"width .5s" }}/>
        </div>

        {/* Timer */}
        <div style={{ display:"flex",alignItems:"center",gap:8,marginBottom:10 }}>
          <div style={{ flex:1,background:"#1e293b",borderRadius:99,height:8,overflow:"hidden" }}>
            <div style={{ width:`${timerPct}%`,height:"100%",background:timerColor,borderRadius:99,transition:"width 1s linear" }}/>
          </div>
          <span className={timeLeft<=10&&!selected?"pulse":""}
            style={{ fontSize:".85rem",fontWeight:800,color:timerColor,minWidth:28,textAlign:"right" }}>
            {timeLeft}s
          </span>
        </div>

        {/* Question */}
        <div style={{ ...S({marginBottom:12}) }}>
          <p style={{ margin:0,fontWeight:700,fontSize:"1rem",lineHeight:1.6 }}>{q.q}</p>
        </div>

        {/* Options */}
        {q.opts.map((opt,i)=>{
          const chosen=selected===opt, correct=opt===q.ans;
          let bg="rgba(255,255,255,0.05)",border="1px solid rgba(255,255,255,0.1)",color="#e2e8f0";
          if(selected){
            if(correct)     {bg="#22c55e22";border="2px solid #22c55e";color="#4ade80";}
            else if(chosen) {bg="#ef444422";border="2px solid #ef4444";color="#fca5a5";}
          }
          return(
            <button key={i} className="btn" disabled={!!selected} onClick={()=>handleAnswer(opt)}
              style={{ display:"block",width:"100%",marginBottom:9,padding:"12px 16px",
                borderRadius:13,fontWeight:600,fontSize:".9rem",fontFamily:"inherit",
                textAlign:"left",color,background:bg,border }}>
              {chosen&&isCorrect&&"✅ "}{chosen&&!isCorrect&&selected!=="__timeout__"&&selected!=="__skip__"&&"❌ "}
              {!chosen&&selected&&correct&&"✅ "}{opt}
            </button>
          );
        })}

        {/* Skip */}
        {!selected&&(
          <button className="btn" onClick={handleSkip}
            style={{ width:"100%",padding:10,borderRadius:13,fontWeight:700,fontSize:".88rem",
              fontFamily:"inherit",color:"#64748b",marginBottom:4,
              background:"rgba(255,255,255,0.04)",border:"1px dashed rgba(255,255,255,0.12)" }}>
            ⏭ Skip this question
          </button>
        )}

        {/* Feedback */}
        {selected&&(
          <div className="pop">
            <div style={{ ...S({marginBottom:10}),fontSize:".85rem",lineHeight:1.5,color:"#cbd5e1",
              background:isCorrect?"#22c55e11":"#ef444411",
              border:`1px solid ${isCorrect?"#22c55e44":"#ef444444"}` }}>
              {selected==="__timeout__"
                ? <><strong style={{ color:"#f87171" }}>⏰ Time's up!</strong> Answer: <strong style={{ color:"#4ade80" }}>{q.ans}</strong> — </>
                : selected==="__skip__"
                ? <><strong style={{ color:"#94a3b8" }}>⏭ Skipped.</strong> Answer: <strong style={{ color:"#4ade80" }}>{q.ans}</strong> — </>
                : <strong style={{ color:isCorrect?"#4ade80":"#f87171" }}>
                    {isCorrect?(streak>=3?"🔥 Streak Bonus! ":"✅ Correct! "):"💡 "}
                  </strong>
              }{q.exp}
              {isCorrect&&streak>=3&&<span style={{ color:"#fb923c" }}> +{Math.round(diffM.pts*1.5)}pts!</span>}
            </div>
            <button className="btn" onClick={nextQuestion}
              style={{ width:"100%",padding:13,borderRadius:14,fontWeight:800,fontSize:"1rem",
                fontFamily:"inherit",color:"#fff",background:`linear-gradient(135deg,${accent},#6366f1)` }}>
              {qIdx+1>=TOTAL?"See Results 🏆":"Next Question →"}
            </button>
          </div>
        )}
      </div>
    </div>
  );

  // ── RESULT ────────────────────────────────────────────────────────────
  if (screen === "result") {
    const g = getResultGrade();
    return (
      <div style={wrap}>
        <style>{CSS}</style>
        <div style={{ maxWidth:440,margin:"0 auto",...S({textAlign:"center"}) }}>
          <div style={{ fontSize:"3rem",marginBottom:6 }}>🏆</div>
          <h2 style={{ fontWeight:900,fontSize:"1.4rem",margin:"0 0 4px" }}>Quest Complete!</h2>
          <p style={{ color:"#94a3b8",marginBottom:6 }}>Well done, <strong>{student.name}</strong>!</p>
          <div style={{ display:"inline-flex",gap:6,alignItems:"center",marginBottom:14,
            background:`${diffM.color}22`,border:`2px solid ${diffM.color}55`,
            borderRadius:12,padding:"6px 14px",fontSize:".82rem" }}>
            <span>{diffM.emoji}</span>
            <span style={{ color:diffM.color,fontWeight:700 }}>{diffM.label}</span>
            <span style={{ color:"#475569" }}>·</span>
            <span style={{ color:"#94a3b8" }}>{topic}</span>
          </div>
          <div style={{ display:"inline-block",borderRadius:16,padding:"16px 28px",marginBottom:16,
            background:`${g.color}22`,border:`3px solid ${g.color}` }}>
            <div style={{ fontSize:"2.8rem",fontWeight:900,color:g.color }}>{g.label}</div>
            <div style={{ fontWeight:700 }}>{g.msg}</div>
          </div>
          <div style={{ display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,marginBottom:18 }}>
            {[{icon:"✅",label:"Score",val:`${score}/${TOTAL}`},{icon:"🎯",label:"Accuracy",val:`${Math.round(score/TOTAL*100)}%`},
              {icon:"🏆",label:"Points",val:points},{icon:"⏭",label:"Skipped",val:skipped}].map(s=>(
              <div key={s.label} style={{ background:"rgba(255,255,255,0.07)",borderRadius:12,
                padding:"12px 6px",border:"1px solid rgba(255,255,255,0.1)" }}>
                <div style={{ fontSize:"1.1rem" }}>{s.icon}</div>
                <div style={{ fontWeight:900,fontSize:"1rem",marginTop:2 }}>{s.val}</div>
                <div style={{ fontSize:".65rem",color:"#94a3b8",marginTop:2 }}>{s.label}</div>
              </div>
            ))}
          </div>
          <div style={{ display:"flex",gap:8,flexWrap:"wrap" }}>
            <button className="btn" onClick={()=>beginQuiz(grade,topic,diff)}
              style={{ flex:1,padding:12,borderRadius:14,fontWeight:800,fontSize:".9rem",
                fontFamily:"inherit",color:"#fff",background:`linear-gradient(135deg,${accent},#6366f1)` }}>
              🔄 Play Again
            </button>
            <button className="btn" onClick={()=>setScreen("difficulty")}
              style={{ flex:1,padding:12,borderRadius:14,fontWeight:700,fontSize:".9rem",
                fontFamily:"inherit",color:"#e2e8f0",background:"rgba(255,255,255,0.08)",border:"1px solid rgba(255,255,255,0.12)" }}>
              ⚔️ Change Level
            </button>
            <button className="btn" onClick={()=>setScreen("progress")}
              style={{ flex:"0 0 100%",padding:12,borderRadius:14,fontWeight:700,fontSize:".9rem",
                fontFamily:"inherit",color:accent,background:`${accent}18`,border:`1px solid ${accent}33` }}>
              📊 View My Progress
            </button>
            <button className="btn" onClick={() => goHome()}
              style={{ flex:"0 0 100%",padding:10,borderRadius:14,fontWeight:600,fontSize:".85rem",
                fontFamily:"inherit",color:"#64748b",background:"transparent",border:"1px dashed rgba(255,255,255,0.1)" }}>
              🏠 Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── PROGRESS ──────────────────────────────────────────────────────────
  if (screen === "progress") {
    const st  = calcStats(student);
    const lv  = st.level || {};
    const bdg = getBadges(student, st);
    return (
      <div style={wrap}>
        <style>{CSS}</style>
        <div style={{ maxWidth:520,margin:"0 auto" }}>
          {/* top bar */}
          <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16 }}>
            <button className="btn" onClick={goHome}
              style={{ background:"rgba(255,255,255,0.07)",border:"1px solid rgba(255,255,255,0.1)",
                borderRadius:10,padding:"6px 12px",color:"#94a3b8",fontSize:".82rem" }}>← Home</button>
            <span style={{ fontWeight:900 }}>📊 My Progress</span>
            <div style={{ width:60 }}/>
          </div>

          {/* profile + level bar */}
          <div className="pop" style={{ ...S({marginBottom:12,background:`${accent}12`,border:`2px solid ${accent}33`}),
            display:"flex",alignItems:"center",gap:14 }}>
            <div style={{ fontSize:"2.5rem",background:"rgba(255,255,255,0.08)",borderRadius:14,
              width:58,height:58,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
              {student.avatar}
            </div>
            <div style={{ flex:1 }}>
              <div style={{ fontWeight:900,fontSize:"1rem" }}>{student.name}</div>
              <div style={{ color:accent,fontSize:".78rem",fontWeight:700,marginTop:1 }}>Grade {student.grade}</div>
              <div style={{ marginTop:8 }}>
                <div style={{ display:"flex",justifyContent:"space-between",fontSize:".68rem",color:"#64748b",marginBottom:3 }}>
                  <span>{lv.emoji} {lv.label}</span>
                  <span>{st.total} / {lv.next?.min||"MAX"} pts</span>
                </div>
                <div style={{ background:"rgba(255,255,255,0.08)",borderRadius:99,height:7,overflow:"hidden" }}>
                  <div style={{ width:`${lv.pct||0}%`,height:"100%",background:lv.color,borderRadius:99,transition:"width .8s" }}/>
                </div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div style={{ display:"flex",gap:6,marginBottom:12,background:"rgba(255,255,255,0.04)",
            borderRadius:14,padding:4 }}>
            {["overview","history","badges"].map(t=>(
              <button key={t} className="tab" onClick={()=>setProgressTab(t)}
                style={{ flex:1,textTransform:"capitalize",
                  color:progressTab===t?"#f1f5f9":"#64748b",
                  background:progressTab===t?`${accent}33`:"transparent" }}>
                {t==="overview"?"📊 Overview":t==="history"?"📋 History":"🏅 Badges"}
              </button>
            ))}
          </div>

          {/* OVERVIEW */}
          {progressTab==="overview"&&(
            <div className="pop">
              <div style={{ display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,marginBottom:12 }}>
                {[{icon:"📝",label:"Quizzes",val:st.sessCount},{icon:"🎯",label:"Avg",val:st.avgAcc?`${Math.round(st.avgAcc)}%`:"—"},
                  {icon:"🔥",label:"Streak",val:`${st.streak}d`},{icon:"🏆",label:"Points",val:st.total}].map(s=>(
                  <div key={s.label} style={{ ...S({padding:"10px 6px"}),textAlign:"center" }}>
                    <div style={{ fontSize:"1.1rem" }}>{s.icon}</div>
                    <div style={{ fontWeight:900,fontSize:".9rem",margin:"3px 0 2px" }}>{s.val}</div>
                    <div style={{ fontSize:".6rem",color:"#64748b" }}>{s.label}</div>
                  </div>
                ))}
              </div>

              {/* Topic accuracy */}
              {st.topics.length>0&&(
                <div style={{ ...S({marginBottom:12}) }}>
                  <div style={{ fontWeight:800,marginBottom:12,fontSize:".88rem" }}>📚 Topic Accuracy</div>
                  {st.topics.map(t=>{
                    const g=getGradeLetter(t.acc);
                    return(
                      <div key={t.topic} style={{ marginBottom:10 }}>
                        <div style={{ display:"flex",justifyContent:"space-between",fontSize:".78rem",marginBottom:4 }}>
                          <span style={{ fontWeight:700 }}>{t.topic}</span>
                          <div style={{ display:"flex",gap:8,alignItems:"center" }}>
                            <span style={{ color:g.c,fontWeight:800 }}>{g.l}</span>
                            <span style={{ color:"#64748b" }}>{t.acc}% · {t.count}q</span>
                          </div>
                        </div>
                        <div style={{ background:"rgba(255,255,255,0.06)",borderRadius:99,height:7,overflow:"hidden" }}>
                          <div style={{ width:`${t.acc}%`,height:"100%",borderRadius:99,
                            background:t.acc>=80?"#22c55e":t.acc>=60?"#facc15":"#f87171",
                            transition:"width .6s" }}/>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Diff breakdown */}
              {student.sessions.length>0&&(
                <div style={{ ...S({marginBottom:12,display:"flex",gap:12}) }}>
                  <div style={{ flex:1 }}>
                    <div style={{ fontWeight:800,marginBottom:10,fontSize:".88rem" }}>⚔️ Difficulty Split</div>
                    {Object.entries(st.diffBreak).map(([d,c])=>(
                      <div key={d} style={{ display:"flex",alignItems:"center",gap:8,marginBottom:8 }}>
                        <div style={{ width:10,height:10,borderRadius:2,background:DIFF_COLOR[d],flexShrink:0 }}/>
                        <span style={{ fontSize:".78rem",flex:1,textTransform:"capitalize" }}>{d}</span>
                        <span style={{ fontWeight:800,fontSize:".78rem",color:DIFF_COLOR[d] }}>{c}</span>
                      </div>
                    ))}
                  </div>
                  <div style={{ display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:6 }}>
                    <Radial pct={st.avgAcc||0} color={accent} size={68}/>
                    <span style={{ fontSize:".68rem",color:"#64748b" }}>Overall</span>
                  </div>
                </div>
              )}

              {/* Weak area */}
              {st.weakest&&st.weakest.acc<70&&(
                <div style={{ ...S(),background:"#f9731611",border:"1px solid #f9731633" }}>
                  <div style={{ fontWeight:800,color:"#fb923c",marginBottom:4,fontSize:".88rem" }}>💡 Needs Practice</div>
                  <div style={{ fontSize:".82rem",color:"#cbd5e1" }}>
                    <strong>{st.weakest.topic}</strong> is your weakest area at {st.weakest.acc}%. Try Easy difficulty to improve!
                  </div>
                </div>
              )}

              {student.sessions.length===0&&(
                <div style={{ textAlign:"center",padding:"40px 20px",color:"#475569" }}>
                  <div style={{ fontSize:"2.5rem",marginBottom:8 }}>📝</div>
                  <div style={{ fontWeight:700 }}>No quizzes yet!</div>
                  <div style={{ fontSize:".82rem",marginTop:4 }}>Complete a quiz to see your stats here.</div>
                  <button className="btn" onClick={()=>setScreen("grade")}
                    style={{ marginTop:14,padding:"10px 24px",borderRadius:14,fontWeight:800,fontSize:".9rem",
                      fontFamily:"inherit",color:"#fff",background:`linear-gradient(135deg,${accent},#6366f1)` }}>
                    Start First Quiz 🚀
                  </button>
                </div>
              )}
            </div>
          )}

          {/* HISTORY */}
          {progressTab==="history"&&(
            <div className="pop">
              {student.sessions.length===0
                ? <div style={{ textAlign:"center",padding:"40px 20px",color:"#475569" }}>
                    <div style={{ fontSize:"2.5rem",marginBottom:8 }}>📋</div>
                    <div style={{ fontWeight:700 }}>No history yet</div>
                  </div>
                : [...student.sessions].reverse().map((s,i)=>{
                    const pct=Math.round((s.score/s.total)*100);
                    const g=getGradeLetter(pct);
                    return(
                      <div key={s.id} style={{ ...S({marginBottom:10,padding:"14px 16px"}),
                        display:"flex",alignItems:"center",gap:12 }}>
                        <div style={{ width:42,height:42,borderRadius:10,display:"flex",alignItems:"center",
                          justifyContent:"center",fontWeight:900,fontSize:"1.1rem",
                          background:`${g.c}22`,color:g.c,flexShrink:0 }}>{g.l}</div>
                        <div style={{ flex:1 }}>
                          <div style={{ fontWeight:800,fontSize:".88rem" }}>{s.topic}</div>
                          <div style={{ fontSize:".7rem",color:"#64748b",marginTop:2 }}>
                            {new Date(s.date).toLocaleDateString("en-GB",{day:"numeric",month:"short"})} · Grade {s.grade}
                          </div>
                          <div style={{ display:"flex",gap:6,marginTop:5,flexWrap:"wrap" }}>
                            <span style={{ fontSize:".68rem",padding:"2px 8px",borderRadius:99,
                              background:`${DIFF_COLOR[s.difficulty]}22`,color:DIFF_COLOR[s.difficulty],fontWeight:700 }}>
                              {s.difficulty}
                            </span>
                            <span style={{ fontSize:".68rem",padding:"2px 8px",borderRadius:99,
                              background:"rgba(255,255,255,0.06)",color:"#94a3b8" }}>
                              {s.score}/{s.total} correct
                            </span>
                          </div>
                        </div>
                        <div style={{ textAlign:"right",flexShrink:0 }}>
                          <div style={{ fontWeight:900,fontSize:"1rem",color:accent }}>+{s.points}</div>
                          <div style={{ fontSize:".65rem",color:"#475569" }}>pts</div>
                        </div>
                      </div>
                    );
                  })
              }
            </div>
          )}

          {/* BADGES */}
          {progressTab==="badges"&&(
            <div className="pop">
              <div style={{ ...S({marginBottom:12}) }}>
                <div style={{ fontWeight:800,marginBottom:6,fontSize:".88rem" }}>
                  🏅 {bdg.filter(b=>b.earned).length}/{bdg.length} Badges Earned
                </div>
                <div style={{ background:"rgba(255,255,255,0.06)",borderRadius:99,height:8,overflow:"hidden" }}>
                  <div style={{ width:`${(bdg.filter(b=>b.earned).length/bdg.length)*100}%`,
                    height:"100%",background:accent,borderRadius:99,transition:"width .6s" }}/>
                </div>
              </div>
              <div style={{ display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12,marginBottom:16 }}>
                {bdg.map((b,i)=><Badge key={i} {...b}/>)}
              </div>
              {(()=>{const next=bdg.find(b=>!b.earned); if(!next) return null;
                return(
                  <div style={{ ...S(),background:"rgba(255,255,255,0.03)",border:"1px dashed rgba(255,255,255,0.1)",textAlign:"center" }}>
                    <div style={{ fontSize:".78rem",color:"#64748b",marginBottom:6 }}>Next badge to unlock</div>
                    <div style={{ fontSize:"2rem" }}>{next.emoji}</div>
                    <div style={{ fontWeight:800,marginTop:4 }}>{next.label}</div>
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      </div>
    );
  }

  return null;
}