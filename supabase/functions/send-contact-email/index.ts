
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface ContactEmailRequest {
  name: string;
  email: string;
  subject: string;
  message: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { name, email, subject, message }: ContactEmailRequest = await req.json();

    console.log('Received contact form submission:', { name, email, subject });

    // For now, just log the message since we don't have email service configured
    console.log('Contact form message:', {
      from: `${name} <${email}>`,
      subject: subject,
      message: message,
      timestamp: new Date().toISOString()
    });

    // In a real implementation, you would send an email here using a service like Resend
    // For now, we'll just return success
    const response = {
      success: true,
      message: "Contact form submitted successfully",
      data: {
        name,
        email,
        subject,
        timestamp: new Date().toISOString()
      }
    };

    console.log("Contact form processed:", response);

    return new Response(JSON.stringify(response), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in send-contact-email function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
