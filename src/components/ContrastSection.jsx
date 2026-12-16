import { useEffect, useState } from 'react'
import { HexColorPicker } from 'react-colorful'

function getLuminance(rgb) {
  const parts = [rgb.r, rgb.g, rgb.b].map((value) => {
    const s = value / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * parts[0] + 0.7152 * parts[1] + 0.0722 * parts[2]
}

async function getColorInfo(hex) {
  const res = await fetch(`https://www.thecolorapi.com/id?hex=${hex.replace('#', '')}&format=json`)
  if (!res.ok) throw new Error('Color API failed with status ' + res.status)
  return res.json()
}

function SwatchRow({ label, value, options, onChoose }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ fontSize: 14, marginBottom: 4 }}>
        {label}: {value}
      </div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {options.map((hex) => (
          <button
            key={hex}
            title={hex}
            onClick={() => onChoose(hex)}
            style={{
              background: hex,
              width: 32,
              height: 32,
              borderRadius: 6,
              border: hex.toLowerCase() === value.toLowerCase() ? '3px solid #333' : '1px solid #ccc',
              cursor: 'pointer',
            }}
          />
        ))}
      </div>
    </div>
  )
}

function ContrastSection({ colors, selected }) {
  const [textColor, setTextColor] = useState(colors[selected])
  const [bgColor, setBgColor] = useState('#ffffff')
  const [target, setTarget] = useState('text')
  const [textInfo, setTextInfo] = useState(null)
  const [bgInfo, setBgInfo] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    setTextColor(colors[selected])
  }, [selected])

  useEffect(() => {
    let ignore = false
    getColorInfo(textColor)
      .then((data) => {
        if (!ignore) setTextInfo(data)
      })
      .catch((err) => {
        console.error('Contrast error:', err)
        setError('Could not load color names from the Color API.')
      })
    return () => {
      ignore = true
    }
  }, [textColor])

  useEffect(() => {
    let ignore = false
    getColorInfo(bgColor)
      .then((data) => {
        if (!ignore) setBgInfo(data)
      })
      .catch((err) => {
        console.error('Contrast error:', err)
        setError('Could not load color names from the Color API.')
      })
    return () => {
      ignore = true
    }
  }, [bgColor])

  const options = ['#ffffff', '#000000', ...colors.filter((c) => c !== '#ffffff' && c !== '#000000')]

  let ratio = null
  if (textInfo && bgInfo) {
    const l1 = getLuminance(textInfo.rgb)
    const l2 = getLuminance(bgInfo.rgb)
    ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
  }

  return (
    <div className="box">
      <h2>Contrast</h2>

      <SwatchRow
        label="Text color"
        value={textColor}
        options={options}
        onChoose={(hex) => {
          setTextColor(hex)
          setTarget('text')
        }}
      />
      <SwatchRow
        label="Background color"
        value={bgColor}
        options={options}
        onChoose={(hex) => {
          setBgColor(hex)
          setTarget('bg')
        }}
      />

      <div style={{ marginBottom: 8 }}>
        <span style={{ fontSize: 14, marginRight: 8 }}>Custom color for:</span>
        <button onClick={() => setTarget('text')} disabled={target === 'text'}>
          Text
        </button>{' '}
        <button onClick={() => setTarget('bg')} disabled={target === 'bg'}>
          Background
        </button>
      </div>
      <HexColorPicker
        color={target === 'text' ? textColor : bgColor}
        onChange={target === 'text' ? setTextColor : setBgColor}
      />

      <div
        style={{
          background: bgColor,
          color: textColor,
          padding: '12px 16px',
          borderRadius: 6,
          border: '1px solid #ccc',
          marginTop: 12,
        }}
      >
        <strong style={{ fontSize: 22 }}>Large sample text</strong>
        <p style={{ margin: '6px 0 0' }}>Normal sample text for checking readability.</p>
      </div>

      {error && <p className="error">{error}</p>}

      {ratio && (
        <ul style={{ listStyle: 'none', padding: 0, fontSize: 14 }}>
          <li>Ratio: {ratio.toFixed(2)}:1</li>
          <li>Normal text AA (4.5): {ratio >= 4.5 ? 'Pass' : 'Fail'}</li>
          <li>Large text AA (3): {ratio >= 3 ? 'Pass' : 'Fail'}</li>
          <li>Normal text AAA (7): {ratio >= 7 ? 'Pass' : 'Fail'}</li>
          <li>
            Text is {textInfo.name.value}, background is {bgInfo.name.value}
          </li>
        </ul>
      )}
    </div>
  )
}

export default ContrastSection
