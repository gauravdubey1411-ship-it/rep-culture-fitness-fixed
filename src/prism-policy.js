// Small, bounded controls may use live glass. Never capture a layout, graph, or data gauge.
const safeControls = /(?:^|\s)(?:glass-soft|btn-accent|prism-icon|prism-wide|reference-primary|reference-check-pill|reference-calendar-secondary|run-pill|rc-plan|gps|run-start|precision-continue|reference-calendar-date|reference-discard-run|reference-stepper|report-coach|rc-mode|rc-more)(?:\s|$)/;
const excluded = /(?:^|\s)(?:reference-dial|reference-hero-dial|rep-nutrition-ring|reference-slide-start|reference-start-alternative|reference-slide-knob|reference-calendar-grid|maplibre[^\s]*)(?:\s|$)/;
export function opticalHostKind(tag,classes='',props={}){
 if(props['data-prism-static']!==undefined||props.dangerouslySetInnerHTML||excluded.test(classes))return null;
 if(tag==='button'&&(safeControls.test(classes)||props['data-prism-optical']==='control'))return 'control';
 if(['section','article','header','div'].includes(tag)&&props['data-prism-optical']==='card')return 'panel';
 return null;
}
