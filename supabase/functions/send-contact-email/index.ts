import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ContactEmailRequest {
  type: 'contact' | 'service';
  name: string;
  email: string;
  subject?: string;
  message?: string;
  projectDetails?: string;
  attachmentUrl?: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { type, name, email, subject, message, projectDetails, attachmentUrl }: ContactEmailRequest = await req.json();

    console.log("Received email request:", { type, name, email, subject: subject || 'N/A' });

    let emailSubject = "";
    let emailContent = "";

    if (type === 'contact') {
      emailSubject = `Contact Form Submission: ${subject}`;
      emailContent = `
        <h2>New Contact Form Submission</h2>
        <h3>Contact Details:</h3>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Subject:</strong> ${subject}</p>
        
        <h3>Message:</h3>
        <p style="white-space: pre-wrap; background: #f5f5f5; padding: 15px; border-radius: 5px;">${message}</p>
        
        <hr style="margin: 20px 0;">
        <p style="color: #666; font-size: 12px;">This message was sent from your portfolio contact form on nesral.online</p>
      `;
    } else if (type === 'service') {
      emailSubject = `Service Request from ${name}`;
      emailContent = `
        <h2>New Service Request</h2>
        <h3>Client Details:</h3>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        
        <h3>Project Details:</h3>
        <p style="white-space: pre-wrap; background: #f5f5f5; padding: 15px; border-radius: 5px;">${projectDetails}</p>
        
        ${attachmentUrl ? `<h3>Attachment:</h3><p><a href="${attachmentUrl}" target="_blank">View Attachment</a></p>` : ''}
        
        <hr style="margin: 20px 0;">
        <p style="color: #666; font-size: 12px;">This request was sent from your portfolio services form on nesral.online</p>
      `;
    }

    const emailResponse = await resend.emails.send({
      from: "Portfolio Contact <onboarding@resend.dev>",
      to: ["kirklarsenc@gmail.com"],
      subject: emailSubject,
      html: emailContent,
      replyTo: email,
    });

    console.log("Email sent successfully:", emailResponse);

    return new Response(JSON.stringify({ success: true, emailResponse }), {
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