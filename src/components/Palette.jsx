function Palette({ colors, selected, onSelect, onReset }) {
  return (
    <div className="box">
      <h2>Palette</h2>
      <p className="note">Click a color to edit it.</p>

      <div className="palette">
        {colors.map((color, index) => (
          <button
            key={index}
            className={index === selected ? 'swatch selected' : 'swatch'}
            onClick={() => onSelect(index)}
          >
            <div className="swatch-color" style={{ backgroundColor: color }}></div>
            <p className="swatch-label">{color}</p>
          </button>
        ))}
      </div>

      <button onClick={onReset}>Reset to image colors</button>{' '}
      <button disabled>Save (coming in week 3)</button>
    </div>
  )
}

export default Palette
