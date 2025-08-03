import { getTableOrders} from "@/database/database";
import { NextResponse } from "next/server";

// Add cache control headers to reduce load
export async function GET(){
    const order = await getTableOrders();

    // Add cache headers to prevent excessive requests
    // Cache for 10 seconds - clients should respect this
    return NextResponse.json(order, {
        headers: {
            'Cache-Control': 'public, max-age=10, s-maxage=10',
        }
    });
}

// Configure route segment to revalidate data at most every 10 seconds
export const revalidate = 10;
