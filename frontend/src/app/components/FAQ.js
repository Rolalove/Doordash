"use client";
import { useState } from "react";
import styles from "./FAQ.module.css"; 

function FAQ() {
  const [openIndex, setOpenIndex] = useState(null);

  const faqs = [
    {
      question: "What documents do I need to rent a car?",
      answer:
        "You'll need a valid driver's license, a credit card in your name, and a government-issued ID (passport or state ID). International renters may need an International Driving Permit.",
    },
    {
      question: "What payment methods do you accept?",
      answer:
        "We accept all major credit cards including Visa, Mastercard, American Express, and Discover. Debit cards are accepted for some vehicle categories with additional verification.",
    },
    {
      question: "Can I modify or cancel my reservation?",
      answer:
        "Yes, you can modify or cancel your reservation up to 24 hours before pickup without penalty. Changes made within 24 hours may incur fees depending on your rental terms.",
    },
    {
      question: "How do I extend my rental period?",
      answer:
        "You can extend your rental through our app, website, or by calling customer service. Extensions are subject to vehicle availability and current rates may apply.",
    },
    {
      question: "What happens if I return the car late?",
      answer:
        "Late returns are charged on an hourly basis up to the daily rate. Returns more than 29 minutes after your scheduled time will incur a late fee. Please contact us if you expect to be late.",
    },
    {
      question: "Is insurance included in the rental price?",
      answer:
        "Basic liability insurance is included. We offer additional coverage options including collision damage waiver, personal accident insurance, and personal effects coverage for extra protection.",
    },
  ];

  const toggle = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section className={styles.faqSection}>
      <h2 className={styles.faqTitle}>Frequently Asked Questions</h2>

      <div>
        {faqs.map((faq, index) => (
          <div key={index} className={styles.faqItem}>
            <button
              onClick={() => toggle(index)}
              className={styles.faqQuestion}
            >
              <span>{faq.question}</span>
              <div
                className={`${styles.iconWrapper} ${
                  openIndex === index ? styles.open : ""
                }`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  className={styles.arrowIcon}
                >
                  <path
                    d="M6 9l6 6 6-6"
                    stroke="white"
                    strokeWidth="2"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </button>
            <p
              className={`${styles.faqAnswer} ${
                openIndex === index ? styles.open : ""
              }`}
            >
              {faq.answer}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default FAQ;
