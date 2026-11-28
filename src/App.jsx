import Palette from './components/Palette'
import Suggestions from './components/Suggestions'
import ImageUploader from './components/ImageUploader'
import ContrastSection from './components/ContrastSection'
import './App.css'

function App() {
  const colors = ['#7f7f7f', '#000000', '#ffffff', '#efefef', '#c6c6c6']

  return (
    <div className="app">
      <h1>Color Palette Lens</h1>
      <p>Upload a photo and turn it into a color palette.</p>

      <div className="layout">
        <div>
          <Palette colors={colors} />
          <Suggestions />
        </div>

        <div>
          <ImageUploader />
          <ContrastSection />
        </div>
      </div>
    </div>
  )
}

export default App
