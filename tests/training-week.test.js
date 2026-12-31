import test from 'node:test'
import assert from 'node:assert/strict'
import {trainingWeek} from '../src/training-week.js'
test('Monday reset and active split goal',()=>{
 assert.deepEqual(trainingWeek([{date:'2026-01-04'}],'2026-01-05',6),
  {current:0,days:[0,0,0,0,0,0,0],completed:0,goal:6})
})
test('count sessions once each and mark only their local days',()=>{
 const records=['2026-01-05','2026-01-05T18:30:00','2026-01-11','2026-01-12','bad'].map(date=>({date}))
 assert.deepEqual(trainingWeek(records,'2026-01-11',4),
  {current:6,days:[2,0,0,0,0,0,1],completed:3,goal:4})
})
