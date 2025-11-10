import styles from "./Footer.module.css";
import Image from "next/image";
import Link from "next/link";
import { FaFacebookF, FaInstagram, FaLinkedinIn } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";

export default function Footer() {  
  return (
    <footer className={styles.footer}>
      <div className={styles.topSection}>
        {/* Brand Section */}
        <div className={styles.brand}>
          <div
            className="relative w-full h-8 mb-3
          "
          >
            <Image
              src="/img/automate-logo2.png"
              alt="AutoMate Logo"
              quality={100}
              fill
            />
          </div>
          <p className={styles.brandDescription}>
            Your trusted partner for premium car rentals. Experience the freedom
            of the road with our diverse fleet of vehicles.
          </p>
          <div className={styles.socials}>
            <a
              href="https://web.facebook.com/profile.php?id=61581763557333"
              aria-label="Facebook"
            >
              <FaFacebookF />
            </a>
            <a
              href="https://www.instagram.com/auto_mate20/"
              aria-label="Instagram"
            >
              <FaInstagram />
            </a>
            <a href="https://x.com/Automate373" aria-label="X (Twitter)">
              <FaXTwitter />
            </a>
            <a
              href="https://www.linkedin.com/company/109412015/admin/feed/following/"
              aria-label="LinkedIn"
            >
              <FaLinkedinIn />
            </a>
          </div>
        </div>

        <div className={styles.links}>
          <div>
            <h3>Quick Links</h3>
            <ul>
              <Link href="https://docs.google.com/document/d/1zOC5txwTQ45B3vAioP9Yfl-n9x31vuNXugUA-P8gn00/edit?usp=sharing">
                Locations
              </Link>

              <Link href="https://docs.google.com/document/d/1zYBxUnPcn3x_2jlJD7ScKnCWtJtFO1QjtWYtKVnUE9M/edit?usp=sharing">
                About Us
              </Link>
            </ul>
          </div>
          <div>
            <h3>Services</h3>
            <ul>
              <Link href="https://docs.google.com/document/d/1D_jepfUK2ZXRle7UcrWRseRQdRoakymhOvxoqjClIGc/edit?usp=sharing">
                Long-term Rentals
              </Link>
              <Link href="https://docs.google.com/document/d/135fhYte5WgE0Ew0nAPvn9OKnvn0ajr0yjLP6pblzypU/edit?usp=sharing">
                Corporate Solutions
              </Link>
              <Link href="https://docs.google.com/document/d/1LdCPnyaOxcb3OdzvmbU_70gLink55NmkTszdOjLAK5g/edit?tab=t.0">
                Airport Pickup
              </Link>
              <Link href="https://docs.google.com/document/d/1QMqn2w7ZYG5axnppR2zPSLO2JaPfznhHWur2JvduhlI/edit?usp=sharing">
                Luxury Collection
              </Link>
              <Link href="https://docs.google.com/document/d/1UXxQp4vGQPFeZBQdTiHTecAZfiAbAC--6mCN0mAORBU/edit?usp=sharing">
                Insurance Options
              </Link>
            </ul>
          </div>
          <div>
            <h3>Contact</h3>
            <ul>
              <li>+234 802 803 4447</li>
              <li>automate373@gmail.com</li>
              <li>9 Bode Thomas Street</li>
              <li>Surulere, Lagos</li>
            </ul>
          </div>
        </div>
      </div>

      <div className={styles.bottomSection}>
        <p>© 2025 AutoMate. All rights reserved.</p>
        <ul className={styles.policy}>
          <li>Privacy Policy</li>
          <li>Terms of Service</li>
          <li>Cookie Policy</li>
        </ul>
      </div>
    </footer>
  );
}
