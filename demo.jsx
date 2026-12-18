import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ToggleButton } from '@astryxdesign/core/ToggleButton'
import '@astryxdesign/core/reset.css'
import '@astryxdesign/core/astryx.css'

const steps = [
  ['Select', 'Choose a file on your device, like a project proposal.'],
  ['Share', 'Send the private link or show the QR code to the recipient.'],
  ['Download', 'The recipient downloads while you keep Beam open.']
]
function Walkthrough() {
  const [step, set] = useState(0)
  return <fieldset aria-label="Beam walkthrough">
    {steps.map(([label], i) => <ToggleButton key={label} label={label} isPressed={step===i}
      onPressedChange={()=>{
        set(i)
        document.querySelector('.spotlight').dataset.step=i
        document.querySelector('#demo-caption').textContent=steps[i][1]
      }}>{label}</ToggleButton>)}
  </fieldset>
}
const mount = document.querySelector('#beam-demo')
if(mount){
 const shadow=mount.attachShadow({mode:'open'})
 for(const href of ['/demo.css','/steps.css']){
   const sheet=document.createElement('link')
   sheet.rel='stylesheet'
   sheet.href=href
   shadow.append(sheet)
 }
 const controls=document.createElement('section')
 shadow.append(controls)
 createRoot(controls).render(<Walkthrough/>)
}
