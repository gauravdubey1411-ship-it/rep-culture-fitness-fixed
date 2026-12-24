import React from 'react';
import {Home,Dumbbell,Footprints,Utensils,TrendingUp} from 'lucide-react';

export default function BottomNav({tab,setTab,setShowRun,feedback,haptics}){
  return (<nav className="fixed reference-floating-nav" aria-label="Main navigation">
          <div className="reference-floating-dock" style={{"--dock-index":Math.max(0,["home","workout","run","fuel","progress"].indexOf(tab))}} data-selected={["home","workout","run","fuel","progress"].includes(tab)}>
            <span className="reference-dock-lens" aria-hidden="true"/>
            {[
              {id:"home",label:"Home",Icon:Home},
              {id:"workout",label:"Train",Icon:Dumbbell},
              {id:"run",label:"Run",Icon:Footprints},
              {id:"fuel",label:"Fuel",Icon:Utensils},
              {id:"progress",label:"Progress",Icon:TrendingUp}
            ].map(({id,label,Icon})=><button key={id} type="button" className="reference-dock-item" aria-label={label} aria-current={tab===id?"page":undefined} title={label} onClick={()=>{if(tab===id){window.scrollTo({top:0,behavior:"instant"});return}feedback("selection",haptics);if(id==="run")setShowRun(true);setTab(id)}}><Icon size={22} strokeWidth={tab===id?2.35:1.8} aria-hidden="true"/></button>)}
          </div>
        </nav>);
}
