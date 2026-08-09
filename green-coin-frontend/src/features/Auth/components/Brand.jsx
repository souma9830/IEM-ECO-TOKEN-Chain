import logo from '../../../assets/images (2).png'
function Brand() {
  return (
    <div className='brand'>
        <div className='top'>
            <img src={logo} alt="Logo" />
        </div>
        <div className='bottom'>
            <h2>
                Green <span>Coin</span>
            </h2>
            <p>Community Waste Ecosystem</p>
        </div>
    </div>
  )
}

export default Brand