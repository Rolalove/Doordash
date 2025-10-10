import styles from "./Footer.module.css";
import Image from "next/image";
import { FaFacebookF, FaInstagram, FaLinkedinIn } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.topSection}>
        {/* Brand Section */}
        <div className={styles.brand}>
          <div className={styles.logoContainer}>
            <Image
              src="/logo.png"
              alt="AutoMate Logo"
              width={50}
              height={50}
              className={styles.logo}
            />
            <h2 className={styles.brandName}>AutoMate</h2>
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
              <li>Our Fleet</li>
              <li>Locations</li>
              <li>Pricing</li>
              <li>About Us</li>
              <li>Careers</li>
            </ul>
          </div>
          <div>
            <h3>Services</h3>
            <ul>
              <li>Long-term Rentals</li>
              <li>Corporate Solutions</li>
              <li>Airport Pickup</li>
              <li>Luxury Collection</li>
              <li>Insurance Options</li>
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
