'use strict';

// Bob Nelson's most recent retirement scorecard, in the order he wrote it.
const BOB_SCORECARD = [
 {id:'steps',name:'Walk',unit:'steps',step:1000,rule:'12 points at 6,000 steps · +2 points per extra 1,000 steps',score:n=>n>=6000?12+2*Math.floor((n-6000)/1000):0},
 {id:'situps',name:'Sit-ups',unit:'reps',step:5,rule:'3 points at 15 reps · +1 point per extra 5 reps',score:n=>n>=15?3+Math.floor((n-15)/5):0},
 {id:'chair',name:'Stand up from a kitchen chair',unit:'reps',step:5,rule:'3 points at 15 reps · +1 point per extra 5 reps',score:n=>n>=15?3+Math.floor((n-15)/5):0},
 {id:'help',name:'Help someone in a major way',detail:'Family, client, friend or stranger.',countLabel:['time','times'],step:1,rule:'5 points each',score:n=>5*n},
 {id:'donate',name:'Donate to Goodwill or others',countLabel:['donation','donations'],step:1,rule:'3 points each',score:n=>3*n},
 {id:'meet',name:'Meet with a client or friend',countLabel:['meeting','meetings'],step:1,rule:'3 points each',score:n=>3*n},
 {id:'call',name:'Send a significant email or make a phone call',countLabel:['contact','contacts'],step:1,rule:'2 points each',score:n=>2*n},
];
