import Navbar from "../components/Navbar";
import video from "./assets/datacenter.mp4";
import { Link } from "react-router-dom";
import "./home.css"; // Import du fichier CSS
import i1 from "./assets/i1.png";
import i2 from "./assets/i3.png";
import i3 from "./assets/i2.png";
import i4 from "./assets/i4.png";
import i5 from "./assets/i5.png";
import l1 from "./assets/l1.png";
import l2 from "./assets/l3.png";
import l3 from "./assets/l2.png";
import l4 from "./assets/l4.png";
import l5 from "./assets/l5.png"; // Correction ici
import b1 from "./assets/b1.png";
import b2 from "./assets/b2.png";
import b3 from "./assets/b3.png";
import b4 from "./assets/b4.png";
import contact from "./assets/contact us.png";
import { useEffect } from "react";
import AOS from "aos";
import "aos/dist/aos.css";




const Home = () => {
  useEffect(() => {
    AOS.init({
      duration: 1500, // Durée de l'animation en ms
       
    });
  }, []); 
  const scrollToSection = (id) => {
    const section = document.getElementById(id);
    if (section) {
      section.scrollIntoView({ behavior: "smooth" });   // ki tenzel contactez nous temchi contacter
    }

  };

  return (
    <div className="home-container" id="about">
      <Navbar />
        <div className="home-content">
        <h1 className="home-title" >
          La plateforme qui gère <br /> votre travail intelligemment
        </h1>
        <div  className="home-description">
         <p className="home-text">
          Optimisez votre gestion de travail avec un suivi clair de chaque étape, du projet à la mise en œuvre, tout en bénéficiant de l'assistance d’un chatbot pour résoudre les problèmes détectés.
        </p>
        </div>
        <Link to="/login" className="home-button" id="products">
          Commencer →
        </Link>
        <Link to="/signup" className="home-button2" id="products">
          S'inscrire
        </Link>
  
        <div data-aos="fade-down" data-aos-delay="300" data-aos-easing="ease-in-out" className="video-container">
          <video autoPlay muted loop controls>
            <source src={video} type="video/mp4" />
          </video>
        </div>
      </div>

      {/* Section des fonctionnalités */}
      <div data-aos="fade-down" data-aos-delay="300" data-aos-easing="ease-in-out" className="features-containerhome">
          <div className="feature-cardhome">
          <div className="circle"></div>
          <img src={i2} className="iconhome" alt="Feature 2" />
          <p className="authhome">Authentification sécurisée</p>
        </div>
        <div className="feature-cardhome">
          <div className="circle"></div>
          <img src={i3} className="iconhome" alt="Feature 3" />
          <p>Gestion des tâches et interventions des salles de serveurs</p>
        </div>
        <div className="feature-cardhome">
          <div className="circle"></div>
          <img src={i1} className="iconhome" alt="Feature 1" />
          <p>Supervision des salles de serveurs et data centers</p>
        </div>
        <div className="feature-cardhome">
          <div className="circle"></div>
          <img src={i4} className="iconhome" alt="Feature 4" />
          <p>Suivi des incidents et résolution des problèmes</p>
        </div>
        <div className="feature-cardhome">
          <div className="circle"></div>
          <img src={i5} className="iconhome" alt="Feature 5" />
          <p>Notifications et alertes en temps réel</p>
        </div>
      </div>

      {/* Bouton d'inscription */}
      <div className="buttonfonc">
        <Link to="/signup">
          <button className="registerfonc" id="data-center">Inscrivez-vous gratuitement</button>
        </Link>
      </div>

      {/* Section des secteurs */}
      <div className="section-background" >
        <div className="desc1">
          <h2 data-aos="fade-down" data-aos-delay="300" data-aos-easing="ease-in-out" className="desc2">
          Optimisation stratégique de la gestion des tâches techniques des 5 secteurs de l'entreprise 
          </h2>
        </div>
        <div data-aos="fade-down" data-aos-delay="300" data-aos-easing="ease-in-out" className="secteurs">
          <div className="secteur">
            <img src={l1} alt="LWS3" />
            <p>LEONI Wiring System Sousse 3</p>
          </div>
          <div className="secteur">
            <img src={l2} alt="LWS4" />
            <p>LEONI Wiring System Sousse 4</p>
          </div>
          <div className="secteur">
            <img src={l3} alt="Manzel Hayet" />
            <p>Manzel Hayet</p>
          </div>
          <div className="secteur">
            <img src={l4} alt="Mateur" />
            <p>Mateur</p>
          </div>
          <div className="secteur">
            <img src={l5} alt="Sidi Bou Ali" />
            <p>Sidi Bou Ali</p>
            </div>
            </div>
          <div className="desc3">
         {/* <p className="desc4" >
          Ce qui rend cette platforme unique
          </p>*/}
        </div>
        
        
          <button  onClick={() => scrollToSection("contact")} className="buttonnn" id="data-center">Contactez-nous</button>
        
        
        <div className="blanc" id="explore">
        <div className="contenu" >
        </div>
        <section className="categories">
        <div className="left-section">
        <h2>EXPLORE <br /> CATEGORIE</h2>
        </div>

    <div data-aos="fade-down" data-aos-delay="300" data-aos-easing="ease-in-out" className="cards-container">
      <div className="card">
        <div className="iconb">
          <img src={b1} alt="Dashboard" />
        </div>
        <h3>Dashboard</h3>
        <p>Vue d’ensemble des tâches et interventions en cours</p>
      </div>

      <div className="card">
        <div className="iconb">
          <img src={b2} alt="checklists" />
        </div>
        <h3>checklists</h3>
        <p> Checklists de maintenance et interventions, Création et suivre des checklists détaillées pour chaque intervention</p>
      </div>

      <div className="card">
        <div className="iconb">
          <img src={b3} alt="communication" />
        </div>
        <h3>communication</h3>
        <p> Permet aux techniciens de communiquer entre eux en temps réel pour échanger des informations sur les interventions en cours avec administrateurs et Chatbot</p>
      </div>

      <div className="card">
        <div className="iconb">
          <img src={b4} alt="AI Solutions" />
        </div>
        <h3>AI Solutions</h3>
        <p>Assistance aux techniciens avec des recommandations pour résoudre les anomalies</p>
      </div>
    </div>
  </section>
 
  </div>
  <div className="samer" id="contact">
  <img data-aos="fade-down" data-aos-delay="300" data-aos-easing="ease-in-out" className="telephone" src={contact} alt="AI Solutions" />
  <div data-aos="fade-down" data-aos-delay="300" data-aos-easing="ease-in-out" className="contact-container">
      <h2>Contactez-nous</h2>
      <p>Get in touch</p>
      <form>
      <input type="text" name="name" placeholder="Name" required />
      <input type="email" name="email" placeholder="E-mail" required />
      <input type="text" name="subject" placeholder="Subject" required />
      <textarea name="description" placeholder="Description"></textarea>
      <button type="submit">Send message ➤</button>
      </form>
  </div>
  </div>
  </div>  
  </div>
     

  );
};


export default Home;


