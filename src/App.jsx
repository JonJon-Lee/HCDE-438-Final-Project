import { useState } from 'react'
import ColorThief from 'colorthief'
import Palette from './components/Palette'
import ColorEditor from './components/ColorEditor'
import Suggestions from './components/Suggestions'
import ImageUploader from './components/ImageUploader'
import ContrastSection from './components/ContrastSection'
import './App.css'

const defaultColors = ['#7f7f7f', '#000000', '#ffffff', '#efefef', '#c6c6c6']

function rgbToHex(rgb) {
  let hex = '#'
  for (const number of rgb) {
    hex = hex + number.toString(16).padStart(2, '0')
  }
  return hex
}

function App() {
  const [imageUrl, setImageUrl] = useState('')
  const [colors, setColors] = useState(defaultColors)
  const [imageColors, setImageColors] = useState(defaultColors)
  const [selected, setSelected] = useState(0)
  const [error, setError] = useState('')

  function handleFileChosen(file) {
    setError('')
    setImageUrl(URL.createObjectURL(file))
  }

  function handleImageLoaded(imageElement) {
    try {
      const rgbColors = new ColorThief().getPalette(imageElement, 5)
      const hexColors = rgbColors.map((rgb) => rgbToHex(rgb))
      setColors(hexColors)
      setImageColors(hexColors)
      setSelected(0)
    } catch (err) {
      setError('Could not read colors from that image.')
    }
  }

  function changeSelectedColor(newHex) {
    const newColors = [...colors]
    newColors[selected] = newHex
    setColors(newColors)
  }

  return (
    <div className="app">
      <h1>Color Palette Lens</h1>
      <p>Upload a photo and turn it into a color palette.</p>
      {error && <p className="error">{error}</p>}

      <div className="layout">
        <div>
          <Palette
            colors={colors}
            selected={selected}
            onSelect={setSelected}
            onReset={() => setColors(imageColors)}
          />
          <ColorEditor color={colors[selected]} onChange={changeSelectedColor} />
          <Suggestions />
        </div>

        <div>
          <ImageUploader
            imageUrl={imageUrl}
            onFileChosen={handleFileChosen}
            onImageLoaded={handleImageLoaded}
          />
          <ContrastSection />
        </div>
      </div>
    </div>
  )
}

export default App
