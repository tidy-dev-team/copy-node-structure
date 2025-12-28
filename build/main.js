var o=Object.defineProperty;var x=Object.getOwnPropertyDescriptor;var N=Object.getOwnPropertyNames,u=Object.getOwnPropertySymbols;var l=Object.prototype.hasOwnProperty,b=Object.prototype.propertyIsEnumerable;var p=(t,e,i)=>e in t?o(t,e,{enumerable:!0,configurable:!0,writable:!0,value:i}):t[e]=i,d=(t,e)=>{for(var i in e||(e={}))l.call(e,i)&&p(t,i,e[i]);if(u)for(var i of u(e))b.call(e,i)&&p(t,i,e[i]);return t};var k=(t,e)=>()=>(t&&(e=t(t=0)),e);var S=(t,e)=>{for(var i in e)o(t,i,{get:e[i],enumerable:!0})},M=(t,e,i,s)=>{if(e&&typeof e=="object"||typeof e=="function")for(let r of N(e))!l.call(t,r)&&r!==i&&o(t,r,{get:()=>e[r],enumerable:!(s=x(e,r))||s.enumerable});return t};var R=t=>M(o({},"__esModule",{value:!0}),t);var m={};S(m,{default:()=>L});function O(t){return{visible:t.visible,locked:t.locked}}function A(t){return{opacity:t.opacity,blendMode:t.blendMode,isMask:t.isMask,effects:JSON.parse(JSON.stringify(t.effects))}}function C(t){return{fills:JSON.parse(JSON.stringify(t.fills)),strokes:JSON.parse(JSON.stringify(t.strokes)),strokeWeight:"strokeWeight"in t?t.strokeWeight:void 0,strokeAlign:"strokeAlign"in t?t.strokeAlign:void 0,strokeCap:"strokeCap"in t?t.strokeCap:void 0,strokeJoin:"strokeJoin"in t?t.strokeJoin:void 0}}function w(t){let e={};return"cornerRadius"in t&&(e.cornerRadius=t.cornerRadius),"topLeftRadius"in t&&(e.topLeftRadius=t.topLeftRadius,e.topRightRadius=t.topRightRadius,e.bottomLeftRadius=t.bottomLeftRadius,e.bottomRightRadius=t.bottomRightRadius),e}function f(t){return t.layoutMode==="NONE"?{layoutMode:"NONE"}:{layoutMode:t.layoutMode,layoutWrap:t.layoutWrap,primaryAxisSizingMode:t.primaryAxisSizingMode,counterAxisSizingMode:t.counterAxisSizingMode,primaryAxisAlignItems:t.primaryAxisAlignItems,counterAxisAlignItems:t.counterAxisAlignItems,paddingTop:t.paddingTop,paddingRight:t.paddingRight,paddingBottom:t.paddingBottom,paddingLeft:t.paddingLeft,itemSpacing:t.itemSpacing,counterAxisSpacing:t.counterAxisSpacing}}function z(t){return{constraints:t.constraints}}function P(t){return{characters:t.characters,fontSize:t.fontSize,fontName:t.fontName,fontWeight:t.fontWeight,textAlignHorizontal:t.textAlignHorizontal,textAlignVertical:t.textAlignVertical,textAutoResize:t.textAutoResize,textCase:t.textCase,textDecoration:t.textDecoration,letterSpacing:t.letterSpacing,lineHeight:t.lineHeight,paragraphIndent:t.paragraphIndent,paragraphSpacing:t.paragraphSpacing}}function T(t){var i;let e=t.mainComponent;return{mainComponentId:e==null?void 0:e.id,mainComponentName:e==null?void 0:e.name,componentSetName:((i=e==null?void 0:e.parent)==null?void 0:i.type)==="COMPONENT_SET"?e.parent.name:void 0}}function E(t){var e;return{componentSetName:((e=t.parent)==null?void 0:e.type)==="COMPONENT_SET"?t.parent.name:void 0}}function I(t){return{vectorPaths:t.vectorPaths}}function j(t){let e=[t.name],i=t.parent;for(;i&&i.type!=="DOCUMENT";)"name"in i&&e.unshift(i.name),i=i.parent;return e.join(" / ")}function n(t,e){try{return t()}catch(i){return e}}function J(t){let e=d({},O(t));switch("opacity"in t&&Object.assign(e,n(()=>A(t),{})),"fills"in t&&"strokes"in t&&Object.assign(e,n(()=>C(t),{})),("cornerRadius"in t||"topLeftRadius"in t)&&Object.assign(e,n(()=>w(t),{})),"constraints"in t&&Object.assign(e,n(()=>z(t),{})),t.type){case"TEXT":Object.assign(e,n(()=>P(t),{}));break;case"FRAME":case"COMPONENT":Object.assign(e,n(()=>f(t),{})),t.type==="COMPONENT"&&Object.assign(e,n(()=>E(t),{}));break;case"INSTANCE":Object.assign(e,n(()=>f(t),{})),Object.assign(e,n(()=>T(t),{}));break;case"VECTOR":Object.assign(e,n(()=>I(t),{}));break}return{id:t.id,name:t.name,type:t.type,path:j(t),position:{x:t.x,y:t.y},size:{width:t.width,height:t.height},properties:e}}function c(t){let e=J(t);return"children"in t&&t.children.length>0&&(e.children=t.children.map(i=>c(i))),e}function g(t){let e=1;if(t.children)for(let i of t.children)e+=g(i);return e}function L(){let t=figma.currentPage.selection;if(t.length===0){figma.notify("Please select a node first",{error:!0}),figma.closePlugin();return}let e=t.length===1?c(t[0]):t.map(a=>c(a)),i=JSON.stringify(e,null,2),s=Array.isArray(e)?e.reduce((a,h)=>a+g(h),0):g(e),r=`
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { margin: 0; padding: 8px; font-family: Inter, sans-serif; font-size: 11px; }
        textarea { width: 100%; height: 60px; font-size: 10px; }
        button { margin-top: 8px; width: 100%; padding: 6px; cursor: pointer; }
      </style>
    </head>
    <body>
      <div>JSON ready. Click to copy:</div>
      <textarea id="copyarea" readonly></textarea>
      <button id="copybtn">Copy to Clipboard</button>
      <script>
        const data = ${JSON.stringify(i)};
        const textarea = document.getElementById('copyarea');
        const btn = document.getElementById('copybtn');
        
        textarea.value = data;
        
        btn.addEventListener('click', async () => {
          try {
            await navigator.clipboard.writeText(data);
            parent.postMessage({ pluginMessage: { type: 'success' } }, '*');
          } catch (err) {
            textarea.select();
            document.execCommand('copy');
            parent.postMessage({ pluginMessage: { type: 'success' } }, '*');
          }
        });
        
        // Auto-focus and try to copy
        textarea.focus();
        textarea.select();
      </script>
    </body>
    </html>
  `;figma.showUI(r,{width:300,height:140}),figma.ui.onmessage=a=>{a.type==="success"?figma.notify(`Copied ${s} node(s) to clipboard`):figma.notify("Failed to copy to clipboard",{error:!0}),figma.closePlugin()}}var y=k(()=>{"use strict"});var v={"src/main.ts--default":(y(),R(m)).default},B="src/main.ts--default";v[B]();
