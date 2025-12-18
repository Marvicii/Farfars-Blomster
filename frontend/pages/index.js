import { useMemo } from "react";
import Button from "../compontents/button";
import Garentee from "../sections/product_garentee";
import StoreInformation from "../sections/store_information";

export default function Home() {
  const years = useMemo(() => new Date().getFullYear() - 2011, []);
  return (
    <>
      <section id='introduction'>
        <div>
          <h1>Farfars Blomster</h1>
          <p>
            I de sidste {years} år har vi solgt blomster til både private,
            offentlige og erhvervskunder, i og omkring Ringsted.
          </p>
          <p>Hos os finder man et stort udvalg af buketter og gave-ideer.</p>
          <p>
            Om det er blomster til glæde eller sorg, har vi det helt store
            udvalg.
          </p>
          <p>
            Og handler det om blomster til bisættelse / begravelse, så har vi
            gratis levering i hele Ringsted kommune.
          </p>
          <Button btnText='Hvem er vi' href='/om_os' />
        </div>
      </section>

      <section>
        <div>
          <h2>
            Vi har noget til enhver anledning – om det er blomster, gaver eller
            bare en smuk plante.
          </h2>
          <p>
            Der findes utallige grunde til at give blomster, og med vores brede
            udvalg kan du altid finde det perfekte match til enhver begivenhed.
          </p>
        </div>
        <div></div>

        <div>
          <p>
            ...eller er der noget helt andet du leder efter, kan du se hele
            vores udvalg.
          </p>
          <Button btnText='Se hele vores udvalg' href='/vores_udvalg' />
        </div>
      </section>

      <Garentee />
      <StoreInformation />
    </>
  );
}
