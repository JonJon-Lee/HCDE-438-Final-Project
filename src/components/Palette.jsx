function Palette({ colors, selected, onSelect, onReset, onSave, paletteName, onNameChange }) {
  return (
    <div className="box">
      <h2>Palette</h2>
      <p className="note">Click a color to edit it.</p>

      <div className="palette">
        {colors.map((hex, index) => (
          <div
            key={index}
            className={index === selected ? 'swatch selected' : 'swatch'}
            role="button"
            tabIndex={0}
            onClick={() => onSelect(index)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                onSelect(index)
              }
            }}
          >
            <div className="swatch-color" style={{ background: hex }} />
            <div className="swatch-label">{hex}</div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 10 }}>
        <input
          type="text"
          placeholder="Palette name (optional)"
          value={paletteName}
          maxLength={60}
          onChange={(event) => onNameChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') onSave()
          }}
          style={{ marginBottom: 8, display: 'block' }}
        />
        <button type="button" onClick={onReset}>
          Reset to image colors
        </button>{' '}
        <button type="button" onClick={onSave}>
          Save
        </button>
      </div>
    </div>
  )
}

export default Palette
