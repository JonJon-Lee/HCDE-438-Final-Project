import { useEffect, useState } from 'react'
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import ColorThief from 'colorthief'
import { onAuthStateChanged } from 'firebase/auth'
import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
import { auth, db } from './firebase'
import Palette from './components/Palette'
import ColorEditor from './components/ColorEditor'
import Suggestions from './components/Suggestions'
import ImageUploader from './components/ImageUploader'
import ContrastSection from './components/ContrastSection'
import SavedPalettes from './components/SavedPalettes'
import { AuthBar, AuthForm } from './components/Auth'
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
  const navigate = useNavigate()
  const [imageUrl, setImageUrl] = useState('')
  const [colors, setColors] = useState(defaultColors)
  const [imageColors, setImageColors] = useState(defaultColors)
  const [selected, setSelected] = useState(0)
  const [error, setError] = useState('')
  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [paletteName, setPaletteName] = useState('')
  const [saveStatus, setSaveStatus] = useState('')

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setAuthReady(true)
    })
    return unsubscribe
  }, [])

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

  function loadSavedPalette(savedColors) {
    setColors(savedColors)
    setSelected(0)
  }

  async function handleSavePalette() {
    setError('')
    if (!user) {
      navigate('/login')
      return
    }

    let name = paletteName.trim()
    if (name === '') {
      name = 'Palette ' + new Date().toLocaleString([], {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      })
    }

    setSaveStatus('Saving...')
    let finished = false
    setTimeout(() => {
      if (!finished) {
        setSaveStatus('')
        setError('Saving timed out. Check that your Firestore database is created and your rules are published.')
      }
    }, 8000)

    try {
      await addDoc(collection(db, 'users', user.uid, 'palettes'), {
        name: name,
        colors: colors,
        createdAt: serverTimestamp(),
      })
      finished = true
      setError('')
      setPaletteName('')
      setSaveStatus('Palette saved.')
      setTimeout(() => setSaveStatus(''), 3000)
    } catch (err) {
      finished = true
      console.error('Save error:', err)
      setSaveStatus('')
      setError('Could not save the palette. ' + (err.code || ''))
    }
  }

  if (!authReady) {
    return (
      <div className="app">
        <p className="note">Loading...</p>
      </div>
    )
  }

  const mainPage = (
    <>
      <AuthBar user={user} />
      <h1>Color Palette Lens</h1>
      <p>Upload a photo and turn it into a color palette.</p>
      {error && <p className="error">{error}</p>}
      {saveStatus && <p className="note">{saveStatus}</p>}

      <div className="layout">
        <div>
          <Palette
            colors={colors}
            selected={selected}
            onSelect={setSelected}
            onReset={() => setColors(imageColors)}
            onSave={handleSavePalette}
            paletteName={paletteName}
            onNameChange={setPaletteName}
          />
          <ColorEditor color={colors[selected]} onChange={changeSelectedColor} />
          <Suggestions colors={colors} selected={selected} onPick={changeSelectedColor} />
        </div>

        <div>
          <ImageUploader
            imageUrl={imageUrl}
            onFileChosen={handleFileChosen}
            onImageLoaded={handleImageLoaded}
          />
          <ContrastSection colors={colors} selected={selected} />
          <SavedPalettes user={user} onLoad={loadSavedPalette} />
        </div>
      </div>
    </>
  )

  return (
    <div className="app">
      <Routes>
        <Route path="/" element={mainPage} />
        <Route path="/login" element={user ? <Navigate to="/" /> : <AuthForm mode="login" />} />
        <Route path="/signup" element={user ? <Navigate to="/" /> : <AuthForm mode="signup" />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </div>
  )
}

export default App
