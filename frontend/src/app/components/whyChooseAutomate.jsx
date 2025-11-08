import styles from './Choose.module.css'

export default function Whychooseautomate() {
    return(
        <main > 
          <div className={styles.choose}>
                <div className=" text-center">
                    <h1>Why ChooseAutomate</h1>
                    <p> Experience hassle-free car rental with verified vehicles, instant booking, and 24/7 support</p>
                </div>

                {/* cards */}
                <div className={styles.cardSection}>
                      <div  className='border rounded-xl p-10  '>
                        <div> car</div>
                        <div><h1>Premium Fleet</h1></div>
                        <div><p>Choose from a wide selection of verified, well-maintained vehicles for any occasion</p></div>
                      </div>


                      <div  className='border rounded-xl p-10 grid gap-0.5  ' >
                     <div>
                     <div>time</div>
                     </div>
                        <div>
                        <div><h1>Instant Booking</h1></div>
                        <div><p>Book your car in minutes with our streamlined verification process</p></div>
                        </div>
                      </div>


                      <div  className='border rounded-sm p-10  gap-30'>
                        <div>Location</div>
                        <div> <h1>Flexible Pickup</h1></div>
                        <div><p>Choose from multiple locations or get free delivery to your doorstep</p></div>
                      </div>
                </div>
            </div>
        </main>
    )
}