import { Link } from 'react-router-dom'
import './Button.css'

const Button = ({variant='primary', to, type = 'button', onClick, disabled = false, full = false, children})=>{
    const className = `btn btn-${variant}${full ? ' btn-full' : ''}`

    if(to){
        return <Link to={to} className={className} onClick={onClick}>{children}</Link>
    }

    return(
        <button type={type} className={className} onClick={onClick} disabled={disabled}>
            {children}
        </button>
    )
}

export default Button
