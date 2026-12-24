// Preserve actual HTML, props, refs, keys and handlers. Only opt in legacy UI hosts;
// never wrap native inputs, maps, media, third-party code, or generated glass components.
export default function prismHosts({types:t}){
 return {name:'rep-prism-hosts',visitor:{Program(path,state){
  const file=String(state.filename||state.file.opts.filename||'').replaceAll('\\','/');
  if(!/(\/App\.jsx|\/src\/[^/]+\.jsx)$/.test(file)||/\/(main|BottomNav|prism-runtime|prism-surface|RunMap)\.jsx$/.test(file))return;
  let used=false;
  const id=path.scope.generateUidIdentifier('PrismSurface');
  path.traverse({JSXElement(p){
   const o=p.node.openingElement;
   if(!t.isJSXIdentifier(o.name))return;
   const tag=o.name.name;
   if(!['button','section','article','header','div'].includes(tag))return;
   if(tag!=='button'&&!o.attributes.some(a=>t.isJSXAttribute(a)&&t.isJSXIdentifier(a.name,{name:'data-prism-optical'})))return;
   const a=o.attributes.find(a=>t.isJSXAttribute(a)&&t.isJSXIdentifier(a.name,{name:'className'}));
   // Buttons, summaries and details may have no class; runtime excludes plain/unsafe hosts.
   if(!a&&!['button','summary','details'].includes(tag))return;
   o.name=t.jsxIdentifier(id.name);
   if(p.node.closingElement)p.node.closingElement.name=t.jsxIdentifier(id.name);
   o.attributes.unshift(t.jsxAttribute(t.jsxIdentifier('as'),t.stringLiteral(tag)));
   used=true;
  }});
  if(used)path.unshiftContainer('body',t.importDeclaration([t.importSpecifier(id,t.identifier('PrismSurface'))],t.stringLiteral('@/prism-surface.jsx')));
 }}};
}
