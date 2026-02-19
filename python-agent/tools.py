import logging
import os
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from typing import Optional

import requests
# from pydantic_ai import RunContext # Removed

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

import time

async def get_weather(city: str) -> str:
    """
    Get the current weather for a given city.
    
    Args:
        ctx: Run context
        city: The name of the city to get weather for
    """
    max_retries = 3
    for attempt in range(max_retries):
        try:
            response = requests.get(f"https://wttr.in/{city}?format=3", timeout=10)
            if response.status_code == 200:
                weather_report = response.text.strip()
                logger.info(f"Weather for {city}: {weather_report}")
                return weather_report
            else:
                logger.error(f"Failed to get weather for {city}: {response.status_code}")
                return f"Could not retrieve weather for {city}."
        except (requests.exceptions.RequestException, ConnectionResetError) as e:
            if attempt < max_retries - 1:
                logger.warning(f"Attempt {attempt + 1} failed for {city}: {e}. Retrying...")
                time.sleep(1)
                continue
            logger.error(f"Error retrieving weather for {city} after {max_retries} attempts: {e}")
            return f"An error occurred while retrieving weather for {city}."

async def search_web(query: str) -> str:
    """
    Search the web using DuckDuckGo.
    
    Args:
        ctx: Run context
        query: The search query
    """
    try:
        from ddgs import DDGS
        with DDGS() as ddgs:
            # Using list() to consume the generator
            results = list(ddgs.text(query, max_results=5))
            if not results:
                return f"No search results found for '{query}'."
            
            output = []
            for r in results:
                title = r.get('title', 'No Title')
                link = r.get('href', 'No URL')
                body = r.get('body', 'No description available')
                output.append(f"- {title}: {link}\n  {body}")
            
            formatted_results = "\n".join(output)
            logger.info(f"Search results for '{query}' retrieved.")
            return formatted_results
    except Exception as e:
        logger.error(f"Error searching the web for '{query}': {e}")
        return f"An error occurred while searching the web for '{query}'."

async def send_email(
    to_email: str,
    subject: str,
    message: str,
    cc_email: Optional[str] = None
) -> str:
    """
    Send an email through Zoho mail.
    
    Args:
        ctx: Run context
        to_email: Recipient email address
        subject: Email subject line
        message: Email body content
        cc_email: Optional CC email address
    """
    try:
        # Zoho SMTP configuration
        smtp_server = "smtp.zoho.in"
        smtp_port = 587
        
        # Get credentials from environment variables
        zoho_user = os.getenv("ZOHO_USER")
        zoho_password = os.getenv("ZOHO_APP_PASSWORD")
        
        if not zoho_user or not zoho_password:
            logger.error("Zoho credentials not found in environment variables")
            return "Email sending failed: Zoho credentials not configured."
        
        # Create message
        msg = MIMEMultipart()
        msg['From'] = zoho_user
        msg['To'] = to_email
        msg['Subject'] = subject
        
        # Add CC if provided
        recipients = [to_email]
        if cc_email:
            msg['Cc'] = cc_email
            recipients.append(cc_email)
        
        # Attach message body
        msg.attach(MIMEText(message, 'plain'))
        
        # Connect to Zoho SMTP server
        with smtplib.SMTP(smtp_server, smtp_port) as server:
            server.starttls()
            server.login(zoho_user, zoho_password)
            text = msg.as_string()
            server.sendmail(zoho_user, recipients, text)
        
        logger.info(f"Email sent successfully to {to_email}")
        return f"Email sent successfully to {to_email}"
        
    except smtplib.SMTPAuthenticationError:
        logger.error("Zoho authentication failed")
        return "Email sending failed: Authentication error. Please check your Zoho credentials."
    except smtplib.SMTPException as e:
        logger.error(f"SMTP error occurred: {e}")
        return f"Email sending failed: SMTP error - {str(e)}"
    except Exception as e:
        logger.error(f"Error sending email: {e}")
        return f"An error occurred while sending email: {str(e)}"
