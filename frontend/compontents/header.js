import { logo } from '../styles/variables.js';

export default function Header() {
    return (
        <>
            <header>
                <nav>
                    <a href="/" id="headerLogo">Farfars<br/>Blomster</a>
                    <div>
                        <a href="/vores_udvalg">Vores Udvalg</a>
                        <a href="/om_os">Om os</a>
                        <a href="/kontakt">Kontakt</a>
                    </div>
                </nav>
            </header>

            <style jsx>{`
                header {
                    display: inline-flex;
                    width: 100%;
                    padding: 1rem 2rem;
                    box-sizing: border-box;
                    margin: 0;
                }

                #headerLogo {
                    font-size: 1.5rem;
                    font-weight: 700;
                    background-color: radial-gradient(90deg, ${logo.logo_outtercolor}, ${logo.logo_innercolor});
                    text-decoration: none;
                    line-height: 1.2;
                    transition: color 0.3s ease;
                }`}
                </style>
        </>
    );
}