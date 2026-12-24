import './../css/App.css'
import Heading from './Heading'
import ProductControlHub from './ProductHub'
import SignIn from './SignIn'

function App() {
  return (
    <div className='grid-body'>
      <Heading />
      <ProductControlHub />
      <SignIn />
    </div>
  )
}

export default App