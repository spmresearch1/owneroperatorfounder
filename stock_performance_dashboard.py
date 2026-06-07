import json
import pandas as pd
import yfinance as yf
import streamlit as st
from datetime import datetime, timedelta
import numpy as np
from concurrent.futures import ThreadPoolExecutor, as_completed
import time
import os

# Set API key for financial data
os.environ["MASSIVE_API_KEY"] = "vrI4RyAujqZ92XFQ9UUpLijdzd6MPuTu"

st.set_page_config(
    page_title="谁当家 — Owner. Operator. Founder", 
    layout="wide",
    initial_sidebar_state="collapsed"
)

# Dangjia Design System CSS - Streamlit Compatible
st.markdown("""
<style>
    @import url('https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@300;400;500;600;700&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@300;400;500;600&display=swap');
    
    :root {
        --bg: #0a0a0a;
        --ink: #e8e6e1;
        --ink-dim: #8a877f;
        --ink-faint: #4a4842;
        --rule: #1f1e1b;
        --rule-strong: #2a2925;
        --accent: #c8553d;
    }
    
    .stApp {
        background: var(--bg);
        color: var(--ink);
        font-family: "Inter", system-ui, sans-serif;
        font-weight: 300;
        line-height: 1.5;
    }
    
    .main {
        padding: 0;
        max-width: none;
        background: var(--bg);
    }
    
    /* Hide Streamlit elements */
    .stDeployButton { display: none; }
    header[data-testid="stHeader"] { display: none; }
    .stToolbar { display: none; }
    .stDecoration { display: none; }
    .stSidebar { display: none; }
    
    /* Typography */
    h1, h2, h3 {
        font-family: "Noto Serif SC", "Cormorant Garamond", serif;
        color: var(--ink);
    }
    
    /* Buttons */
    .stButton > button {
        background: transparent;
        border: 1px solid var(--accent);
        color: var(--accent);
        font-family: "Inter", system-ui, sans-serif;
        font-size: 11px;
        font-weight: 400;
        letter-spacing: 0.25em;
        text-transform: uppercase;
        padding: 18px 28px;
        transition: all 0.25s ease;
    }
    
    .stButton > button:hover {
        background: var(--accent);
        color: var(--bg);
        border-color: var(--accent);
    }
    
    /* Radio buttons */
    .stRadio > div {
        background: transparent;
    }
    
    .stRadio label {
        color: var(--ink-dim);
        font-family: "Inter", system-ui, sans-serif;
        font-size: 12px;
    }
    
    /* Selectbox */
    .stSelectbox > div > div {
        background: transparent;
        border: 1px solid var(--rule);
        color: var(--ink);
    }
    
    /* Checkboxes */
    .stCheckbox label {
        color: var(--ink-dim);
        font-family: "Inter", system-ui, sans-serif;
        font-size: 12px;
    }
    
    /* Multiselect */
    .stMultiSelect > div > div {
        background: transparent;
        border: 1px solid var(--rule);
    }
    
    /* Dataframe */
    .stDataFrame {
        background: var(--bg) !important;
        border: 1px solid var(--rule-strong) !important;
        border-radius: 0 !important;
    }
    
    .stDataFrame > div {
        background: var(--bg) !important;
    }
    
    .stDataFrame table {
        background: var(--bg) !important;
        color: var(--ink) !important;
        font-family: "JetBrains Mono", monospace !important;
        font-size: 14px !important;
    }
    
    .stDataFrame thead {
        background: var(--bg) !important;
    }
    
    .stDataFrame thead th {
        background: var(--bg) !important;
        color: var(--ink-dim) !important;
        font-family: "Inter", system-ui, sans-serif !important;
        font-size: 11px !important;
        font-weight: 400 !important;
        letter-spacing: 0.22em !important;
        text-transform: uppercase !important;
        border-bottom: 1px solid var(--rule-strong) !important;
        border-top: 1px solid var(--rule-strong) !important;
        padding: 16px !important;
    }
    
    .stDataFrame tbody {
        background: var(--bg) !important;
    }
    
    .stDataFrame tbody td {
        background: var(--bg) !important;
        color: var(--ink) !important;
        border-bottom: 1px solid var(--rule) !important;
        padding: 16px !important;
        font-size: 14px !important;
    }
    
    .stDataFrame tbody tr {
        background: var(--bg) !important;
    }
    
    .stDataFrame tbody tr:hover {
        background: rgba(255,255,255,0.015) !important;
    }
    
    /* Override any white backgrounds */
    .stDataFrame [data-testid="stDataFrame"] {
        background: var(--bg) !important;
    }
    
    .stDataFrame [data-testid="stDataFrame"] > div {
        background: var(--bg) !important;
    }
    
    /* Metrics */
    .stMetric {
        background: transparent;
        border: 1px solid var(--rule);
        padding: 20px;
    }
    
    .stMetric label {
        font-family: "Inter", system-ui, sans-serif;
        font-size: 11px;
        font-weight: 400;
        letter-spacing: 0.22em;
        text-transform: uppercase;
        color: var(--ink-dim);
    }
    
    .stMetric div[data-testid="metric-container"] div {
        font-family: "Noto Serif SC", "Cormorant Garamond", serif;
        font-size: 36px;
        font-weight: 500;
        color: var(--ink);
    }
</style>
""", unsafe_allow_html=True)

@st.cache_data
def load_tickers():
    """Load tickers from JSON file"""
    with open('tickers.json', 'r') as f:
        data = json.load(f)
    return [item['ticker'] for item in data]

def fetch_stock_data(ticker, period="3y"):
    """Fetch stock data for a single ticker"""
    try:
        stock = yf.Ticker(ticker)
        data = stock.history(period=period)
        info = stock.info
        company_name = info.get('longName', info.get('shortName', ticker))
        if data.empty:
            return None, None, None
        return ticker, data, company_name
    except Exception as e:
        return ticker, None, None

@st.cache_data
def get_stock_performance(selected_tickers, max_workers=10):
    """Fetch stock data for multiple tickers with threading"""
    stock_data = {}
    company_names = {}
    
    progress_bar = st.progress(0)
    progress_text = st.empty()
    
    with ThreadPoolExecutor(max_workers=max_workers) as executor:
        future_to_ticker = {executor.submit(fetch_stock_data, ticker): ticker 
                           for ticker in selected_tickers}
        
        completed = 0
        total = len(selected_tickers)
        
        for future in as_completed(future_to_ticker):
            ticker, data, company_name = future.result()
            if data is not None and not data.empty:
                stock_data[ticker] = data
                company_names[ticker] = company_name or ticker
            
            completed += 1
            progress = completed / total
            progress_bar.progress(progress)
            progress_text.text(f"Loading {ticker}... ({completed}/{total})")
    
    progress_bar.empty()
    progress_text.empty()
    
    return stock_data, company_names

def calculate_performance_metrics(stock_data, company_names):
    """Calculate various performance metrics"""
    performance_data = []
    
    for ticker, data in stock_data.items():
        if data.empty:
            continue
            
        current_price = data['Close'].iloc[-1]
        
        # 3-year performance (from start of data)
        start_price_3y = data['Close'].iloc[0]
        performance_3y = ((current_price - start_price_3y) / start_price_3y) * 100
        
        # YTD performance
        current_year = datetime.now().year
        ytd_data = data[data.index.year == current_year]
        if not ytd_data.empty:
            ytd_start_price = ytd_data['Close'].iloc[0]
            performance_ytd = ((current_price - ytd_start_price) / ytd_start_price) * 100
        else:
            performance_ytd = 0
        
        # 1-year performance
        if len(data) >= 252:  # roughly 1 year of trading days
            price_1y_ago = data['Close'].iloc[-252]
            performance_1y = ((current_price - price_1y_ago) / price_1y_ago) * 100
        else:
            performance_1y = performance_3y
        
        performance_data.append({
            'Ticker': ticker,
            'Company': company_names.get(ticker, ticker),
            'Current Price': current_price,
            '3Y Return (%)': performance_3y,
            'YTD Return (%)': performance_ytd,
            '1Y Return (%)': performance_1y,
            'Under $10': current_price < 10
        })
    
    return pd.DataFrame(performance_data)

def main():
    # Load tickers
    all_tickers = load_tickers()
    
    # Simple header and controls
    st.markdown("""
    <div style="padding: 40px 56px; background: var(--bg);">
        <div style="font-family: 'Noto Serif SC', 'Cormorant Garamond', serif; font-weight: 500; font-size: clamp(48px, 7vw, 80px); line-height: 1.05; letter-spacing: -0.01em; margin-bottom: 32px; color: var(--ink);">
            谁当家。<br>
            <span style="color: var(--accent); font-style: italic; font-weight: 400;">Owner. Operator. Founder.</span>
        </div>
    </div>
    """, unsafe_allow_html=True)
    
    # Sample selection
    col1, col2 = st.columns([1, 1])
    
    with col1:
        selection_method = st.radio(
            "Select analysis scope:",
            ["Sample (top 50)", "Sample (top 100)", "Custom selection", "All tickers (900 stocks)"]
        )
    with col2:
        st.markdown(f"""
        <div style="font-family: 'Inter', system-ui, sans-serif; font-size: 11px; font-weight: 400; letter-spacing: 0.22em; text-transform: uppercase; color: var(--ink-dim); margin-bottom: 16px;">UNIVERSE</div>
        <div style="font-family: 'JetBrains Mono', monospace; font-size: 13px; color: var(--ink);">
            {len(all_tickers)} stocks available
        </div>
        """, unsafe_allow_html=True)
    
    if selection_method == "Sample (top 50)":
        selected_tickers = all_tickers[:50]
    elif selection_method == "Sample (top 100)":
        selected_tickers = all_tickers[:100]
    elif selection_method == "Custom selection":
        selected_tickers = st.multiselect(
            "Choose specific tickers:",
            all_tickers,
            default=all_tickers[:20]
        )
    else:
        selected_tickers = all_tickers
    
    if not selected_tickers:
        st.warning("⚠ Please select at least one ticker to begin analysis.")
        return
    
    st.markdown(f"**Selected: {len(selected_tickers)} tickers**")
    
    # Load Data Button
    if st.button("🚀 Open Roster", help="Load performance data"):
        with st.spinner("Fetching stock data..."):
            stock_data, company_names = get_stock_performance(selected_tickers)
        
        if not stock_data:
            st.error("❌ No valid stock data found.")
            return
        
        # Calculate performance metrics
        df = calculate_performance_metrics(stock_data, company_names)
        
        # Debug: Show data info
        st.write("Debug info:")
        st.write(f"Total stocks loaded: {len(df)}")
        st.write(f"Under $10 column type: {df['Under $10'].dtype}")
        st.write(f"Under $10 value counts:")
        st.write(df['Under $10'].value_counts())
        st.write("Sample of price and Under $10 data:")
        st.write(df[['Ticker', 'Current Price', 'Under $10']].head(10))
        
        # Roster Section with Controls
        st.markdown("""
        <div style="padding: 40px 56px 20px; background: var(--bg);">
            <div style="font-family: 'Noto Serif SC', 'Cormorant Garamond', serif; font-weight: 500; font-size: clamp(36px, 4.4vw, 54px); line-height: 1.1; letter-spacing: -0.005em; color: var(--ink); margin-bottom: 24px;">
                谁当家名册。 <span style="color: var(--ink-dim);">Roster</span>
            </div>
        </div>
        """, unsafe_allow_html=True)
        
        # Filter control
        show_under_10_only = st.checkbox("Show only stocks under $10", value=False)
        
        # Filter data
        if show_under_10_only:
            display_df = df[df['Under $10'] == True].copy()
            st.write(f"Showing {len(display_df)} stocks under $10")
        else:
            display_df = df.copy()
            under_10_count = len(df[df['Under $10'] == True])
            st.write(f"Showing all {len(display_df)} stocks ({under_10_count} under $10)")
        
        # Prepare dataframe for display with sortable columns
        display_df_final = display_df.copy()
        
        # Add row numbers
        display_df_final.insert(0, '№', range(1, len(display_df_final) + 1))
        display_df_final['№'] = display_df_final['№'].apply(lambda x: f"{x:03d}")
        
        # Format price with indicator
        display_df_final['Price Display'] = display_df_final.apply(
            lambda row: f"${row['Current Price']:.2f} {'🔴 UNDER $10' if row['Under $10'] else ''}", 
            axis=1
        )
        
        # Keep original numeric columns for sorting, add formatted display columns
        display_df_final['3Y Return Display'] = display_df_final['3Y Return (%)'].apply(lambda x: f"{x:.1f}%")
        display_df_final['YTD Display'] = display_df_final['YTD Return (%)'].apply(lambda x: f"{x:.1f}%")
        display_df_final['1Y Return Display'] = display_df_final['1Y Return (%)'].apply(lambda x: f"{x:.1f}%")
        
        # Select and order columns for display
        display_columns = {
            '№': '№',
            'Ticker': 'Ticker', 
            'Company': 'Company',
            'Current Price': 'Price ($)',
            '3Y Return (%)': '3Y Return (%)',
            'YTD Return (%)': 'YTD (%)',
            '1Y Return (%)': '1Y Return (%)'
        }
        
        final_df = display_df_final[list(display_columns.keys())].rename(columns=display_columns)
        
        # Style the dataframe  
        def highlight_under_10_price(row):
            colors = [''] * len(row)
            if row['Price ($)'] < 10:
                colors[3] = 'color: #c8553d; font-weight: bold;'  # Price column
            return colors
        
        styled_table = final_df.style.apply(highlight_under_10_price, axis=1)
        
        st.dataframe(
            final_df,
            use_container_width=True,
            height=600,
            hide_index=True,
            column_config={
                "№": st.column_config.TextColumn("№", width="small"),
                "Ticker": st.column_config.TextColumn("Ticker", width="small"),
                "Company": st.column_config.TextColumn("Company", width="large"),
                "Price ($)": st.column_config.NumberColumn("Price ($)", format="$%.2f"),
                "3Y Return (%)": st.column_config.NumberColumn("3Y Return (%)", format="%.1f%%"),
                "YTD (%)": st.column_config.NumberColumn("YTD (%)", format="%.1f%%"),
                "1Y Return (%)": st.column_config.NumberColumn("1Y Return (%)", format="%.1f%%")
            }
        )

if __name__ == "__main__":
    main()