import streamlit as st
import streamlit.components.v1 as components
import os

# Set page configuration
st.set_page_config(
    page_title="그만 좀 먹어!",
    page_icon="🍕",
    layout="wide",
    initial_sidebar_state="collapsed"
)

# Custom CSS hacks to make the Streamlit container fullscreen and hide margins
st.markdown("""
    <style>
        #MainMenu {visibility: hidden;}
        footer {visibility: hidden;}
        header {visibility: hidden;}
        .block-container {
            padding-top: 0rem !important;
            padding-bottom: 0rem !important;
            padding-left: 0rem !important;
            padding-right: 0rem !important;
        }
        div[data-testid="stVerticalBlock"] > div:first-child {
            padding: 0;
            margin: 0;
        }
        iframe {
            width: 100vw;
            height: 100vh;
            border: none;
            display: block;
        }
    </style>
""", unsafe_allow_html=True)

# Helper function to load app files and inline them
def load_app():
    # Detect directory
    current_dir = os.path.dirname(os.path.abspath(__file__))
    
    html_path = os.path.join(current_dir, "index.html")
    css_path = os.path.join(current_dir, "style.css")
    js_path = os.path.join(current_dir, "app.js")
    
    if not os.path.exists(html_path):
        st.error("index.html not found!")
        return ""
        
    with open(html_path, "r", encoding="utf-8") as f:
        html = f.read()
        
    css = ""
    if os.path.exists(css_path):
        with open(css_path, "r", encoding="utf-8") as f:
            css = f.read()
            
    js = ""
    if os.path.exists(js_path):
        with open(js_path, "r", encoding="utf-8") as f:
            js = f.read()
            
    # Inject CSS and JS directly
    html = html.replace('<link rel="stylesheet" href="style.css">', f"<style>{css}</style>")
    html = html.replace('<script src="app.js" defer></script>', f"<script>{js}</script>")
    
    return html

app_html = load_app()

if app_html:
    # Render assembled client-side application in fullscreen inside Streamlit
    components.html(app_html, height=920, scrolling=False)
