import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-07-30.basil',
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const sig = request.headers.get('stripe-signature')!;

    // In production, you should set up webhook endpoint secret
    // const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET!;
    // const event = stripe.webhooks.constructEvent(body, sig, endpointSecret);

    const event = JSON.parse(body) as Stripe.Event;

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.metadata?.userId;

        if (userId) {
          await updateDoc(doc(db, 'users', userId), {
            subscriptionStatus: 'active',
            subscriptionId: session.subscription,
            stripeCustomerId: session.customer,
          });
        }
        break;
      }

      case 'customer.subscription.updated':
      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        const userId = subscription.metadata?.userId;

        if (userId) {
          await updateDoc(doc(db, 'users', userId), {
            subscriptionStatus: subscription.status === 'active' ? 'active' : 'inactive',
          });
        }
        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch (error: Error | any) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { error: error.message || 'Webhook handler failed' },
      { status: 400 }
    );
  }
}
