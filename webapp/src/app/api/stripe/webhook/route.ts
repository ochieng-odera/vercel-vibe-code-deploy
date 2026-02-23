import { NextRequest, NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";
import Stripe from "stripe";

export async function POST(request: NextRequest) {
  const stripe = getStripe();
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json(
      { error: "Missing stripe-signature header" },
      { status: 400 }
    );
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch {
    return NextResponse.json(
      { error: "Invalid webhook signature" },
      { status: 400 }
    );
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      const email = session.customer_email;
      if (email) {
        await prisma.subscriber.upsert({
          where: { id: (await prisma.subscriber.findFirst({ where: { email: email.toLowerCase(), authorId: null } }))?.id ?? "" },
          update: { status: "ACTIVE" },
          create: { email: email.toLowerCase(), status: "ACTIVE" },
        }).catch(() =>
          prisma.subscriber.create({
            data: { email: email.toLowerCase(), status: "ACTIVE" },
          })
        );
      }
      break;
    }
    case "customer.subscription.deleted": {
      const subscription = event.data.object as Stripe.Subscription;
      const customerId = subscription.customer as string;
      const customer = await stripe.customers.retrieve(customerId);
      if ("email" in customer && customer.email) {
        await prisma.subscriber.updateMany({
          where: { email: customer.email.toLowerCase() },
          data: { status: "UNSUBSCRIBED" },
        });
      }
      break;
    }
    default:
      break;
  }

  return NextResponse.json({ received: true });
}
