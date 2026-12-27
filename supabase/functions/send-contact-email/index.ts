import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";
import { escapeHtml, renderEmail } from "../_shared/email-shell-classic.ts";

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
      const cleanName = String(name ?? '').trim().slice(0, 160);
      const cleanEmail = String(email ?? '').trim().slice(0, 254);
      const cleanSubject = String(subject ?? '').trim().slice(0, 160);
      const cleanMessage = String(message ?? '').slice(0, 10000);
      const replySubject = encodeURIComponent(`Re: ${cleanSubject || 'Your message'}`);

      emailSubject = `New Contact Message: ${cleanSubject || 'No subject'}`;
      emailContent = renderEmail({
        baseUrl: 'https://nesral.cloud',
        title: 'New Contact Message',
        tone: 'neutral',
        art: 'violet',
        heading: 'New Contact',
        statusLine: 'Message Received',
        bodyHtml: '<p style="margin:0">A new message has arrived through your portfolio contact form.</p>',
        rows: [
          { icon: '&#128100;', label: 'Name', valueHtml: escapeHtml(cleanName || 'Not provided') },
          {
            icon: '&#9993;',
            label: 'Email',
            valueHtml: `<a href="mailto:${encodeURIComponent(cleanEmail)}" style="color:#7c3aed;text-decoration:none">${escapeHtml(cleanEmail || 'Not provided')}</a>`,
          },
          { icon: '&#128196;', label: 'Subject', valueHtml: escapeHtml(cleanSubject || 'No subject') },
        ],
        noteHtml: escapeHtml(cleanMessage || 'No message provided').replace(/\r\n|\r|\n/g, '<br/>'),
        noteIcon: '&#128172;',
        button: {
          href: `mailto:${encodeURIComponent(cleanEmail)}?subject=${replySubject}`,
          label: 'Reply to Message',
        },
        footerNote: 'Thank you for connecting with Nesral!',
        disclaimer: 'You received this because someone used the contact form on nesral.cloud.',
      });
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
        <p style="color: #666; font-size: 12px;">This request was sent from your portfolio services form on nesral.cloud</p>
      `;
    }

    const emailResponse = await resend.emails.send({
      from: "Nesral <hello@nesral.cloud>",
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