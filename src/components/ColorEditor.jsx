import { useState, useEffect } from 'react'
import { HexColorPicker, HexColorInput } from 'react-colorful'

function ColorEditor({ color, onChange }) {
  const [name, setName] = useState('')

  useEffect(() => {
    async function loadName() {
      try {
        const hexWithoutHash = color.replace('#', '')
        const response = await fetch('https://www.thecolorapi.com/id?hex=' + hexWithoutHash)
        const data = await response.json()
        setName(data.name.value)
      } catch (err) {
        setName('')
      }
    }
    loadName()
  }, [color])

  return (
    <div className="box">
      <h2>Edit selected color</h2>
      <HexColorPicker color={color} onChange={onChange} />
      <p>
        <HexColorInput color={color} onChange={onChange} prefixed /> {name}
      </p>
    </div>
  )
}

export default ColorEditor
