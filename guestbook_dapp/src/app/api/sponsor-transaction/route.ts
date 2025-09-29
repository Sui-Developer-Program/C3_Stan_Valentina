import { NextRequest, NextResponse } from 'next/server';
import { EnokiClient } from '@mysten/enoki';

const enoki = new EnokiClient({
  apiKey: process.env.ENOKI_SECRET_KEY!,
});

export async function POST(request: NextRequest) {
  try {
    const { action, txBytes, userAddress, signature, digest } = await request.json();

    if (action === 'create') { //semneaza tranz si face broadcast (se putea si de pe client)
      if (!txBytes || !userAddress) {
        return NextResponse.json(
          { error: 'Missing required fields: txBytes, userAddress' },
          { status: 400 }
        );
      }

      const sponsoredTx = await enoki.createSponsoredTransaction({
        network: 'testnet',
        transactionKindBytes: txBytes,
        sender: userAddress, //adresa userului conectat
        allowedMoveCallTargets: [ //un whitelist de metode pe care le poate sponsoriza
          `${process.env.NEXT_PUBLIC_PACKAGE_ID}::guestbook::post_message`,
          `${process.env.NEXT_PUBLIC_PACKAGE_ID}::guestbook::create_message`,
        ],
        allowedAddresses: [userAddress], //lista de adrese care pot folosi serviciul de sponsorship sau lista de useri ai app sau poate lipsi
      }); //allowedAddresses e opt

      return NextResponse.json({
        sponsoredTransaction: sponsoredTx,
        success: true
      });

    } else if (action === 'execute') {
      if (!signature || !digest) {
        return NextResponse.json(
          { error: 'Missing required fields: signature, digest' },
          { status: 400 }
        );
      }

      const result = await enoki.executeSponsoredTransaction({
        digest,
        signature,
      });

      return NextResponse.json({
        result,
        success: true
      });
    } else {
      return NextResponse.json(
        { error: 'Invalid action. Use "create" or "execute"' },
        { status: 400 }
      );
    }

  } catch (error) {
    console.error('Error with sponsored transaction:', error);
    
    return NextResponse.json(
      { 
        error: 'Failed to process sponsored transaction',
        details: error instanceof Error ? error.message : 'Unknown error',
        message: 'Transaction sponsorship failed. The transaction may not be whitelisted or there may be a configuration issue.'
      },
      { status: 500 }
    );
  }
}