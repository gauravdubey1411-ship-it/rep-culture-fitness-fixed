import identity from './photos/identity.webp';
import baseline from './photos/baseline.webp';
import direction from './photos/direction.webp';
import equipment from './photos/equipment.webp';
import lifestyle from './photos/lifestyle.webp';

export const scenes = [identity,baseline,direction,equipment,lifestyle];
export function workoutScene(day='',index=0){
  if(/rest|recovery|mobility|stretch/i.test(day))return lifestyle;
  if(/run|leg|lower|cardio|hiit|sprint/i.test(day))return direction;
  if(/arm|bicep|shoulder|pull|back|upper/i.test(day))return equipment;
  return [identity,equipment,direction,baseline][index%4];
}
