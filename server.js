const express = require("express");
const bodyParser = require("body-parser");
const crypto = require("crypto");

const app = express();


// ===============================
// IMPORTANT
// ===============================

// Needed for Paystack webhook verification
app.use(
  bodyParser.json({
      verify: (req, res, buf) => {
            req.rawBody = buf;
                }
                  })
                  );


                  // ===============================
                  // TEMP DATABASE
                  // ===============================

                  // Stores subscriptions temporarily
                  // Later you can upgrade to Firebase/MongoDB

                  let subscriptions = {};


                  // ===============================
                  // HOME ROUTE
                  // ===============================

                  app.get("/", (req, res) => {
                    res.send("Backend is running");
                    });


                    // ===============================
                    // PAYSTACK WEBHOOK
                    // ===============================

                    app.post("/webhook", (req, res) => {

                      try {

                          const secret = process.env.PAYSTACK_SECRET_KEY;

                              // Verify webhook signature
                                  const hash = crypto
                                        .createHmac("sha512", secret)
                                              .update(req.rawBody)
                                                    .digest("hex");

                                                        const signature = req.headers["x-paystack-signature"];

                                                            if (hash !== signature) {
                                                                  console.log("Invalid webhook signature");
                                                                        return res.sendStatus(401);
                                                                            }

                                                                                const event = req.body;

                                                                                    console.log("Webhook event received:", event.event);

                                                                                        // ===============================
                                                                                            // PAYMENT SUCCESS
                                                                                                // ===============================

                                                                                                    if (event.event === "charge.success") {

                                                                                                          const customerEmail = event.data.customer.email;
                                                                                                                const reference = event.data.reference;
                                                                                                                      const amount = event.data.amount;

                                                                                                                            subscriptions[customerEmail] = {
                                                                                                                                    subscribed: true,
                                                                                                                                            reference: reference,
                                                                                                                                                    amount: amount,
                                                                                                                                                            date: new Date().toISOString()
                                                                                                                                                                  };

                                                                                                                                                                        console.log("Subscription activated for:", customerEmail);
                                                                                                                                                                            }

                                                                                                                                                                                res.sendStatus(200);

                                                                                                                                                                                  } catch (error) {

                                                                                                                                                                                      console.error("Webhook error:", error);
                                                                                                                                                                                          res.sendStatus(500);

                                                                                                                                                                                            }

                                                                                                                                                                                            });


                                                                                                                                                                                            // ===============================
                                                                                                                                                                                            // CHECK SUBSCRIPTION
                                                                                                                                                                                            // ===============================

                                                                                                                                                                                            app.get("/check", (req, res) => {

                                                                                                                                                                                              const email = req.query.email;

                                                                                                                                                                                                if (!email) {
                                                                                                                                                                                                    return res.status(400).json({
                                                                                                                                                                                                          error: "Email required"
                                                                                                                                                                                                              });
                                                                                                                                                                                                                }

                                                                                                                                                                                                                  const subscription = subscriptions[email];

                                                                                                                                                                                                                    if (subscription && subscription.subscribed) {

                                                                                                                                                                                                                        return res.json({
                                                                                                                                                                                                                              subscribed: true,
                                                                                                                                                                                                                                    data: subscription
                                                                                                                                                                                                                                        });

                                                                                                                                                                                                                                          }

                                                                                                                                                                                                                                            return res.json({
                                                                                                                                                                                                                                                subscribed: false
                                                                                                                                                                                                                                                  });

                                                                                                                                                                                                                                                  });


                                                                                                                                                                                                                                                  // ===============================
                                                                                                                                                                                                                                                  // GET ALL SUBSCRIPTIONS (TESTING)
                                                                                                                                                                                                                                                  // ===============================

                                                                                                                                                                                                                                                  app.get("/subscriptions", (req, res) => {

                                                                                                                                                                                                                                                    res.json(subscriptions);

                                                                                                                                                                                                                                                    });


                                                                                                                                                                                                                                                    // ===============================
                                                                                                                                                                                                                                                    // START SERVER
                                                                                                                                                                                                                                                    // ===============================

                                                                                                                                                                                                                                                    const PORT = process.env.PORT || 3000;

                                                                                                                                                                                                                                                    app.listen(PORT, () => {
                                                                                                                                                                                                                                                      console.log(`Server running on port ${PORT}`);
                                                                                                                                                                                                                                                      });