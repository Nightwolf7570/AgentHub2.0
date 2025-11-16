'use client';

import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { NetworkNode, NetworkEdge, Transaction } from '@/types';

export default function NetworkGraph() {
  const svgRef = useRef<SVGSVGElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });

  useEffect(() => {
    const updateDimensions = () => {
      if (svgRef.current?.parentElement) {
        const { width, height } = svgRef.current.parentElement.getBoundingClientRect();
        setDimensions({ width, height: Math.max(400, height - 80) });
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  useEffect(() => {
    fetchAndRenderGraph();
    const interval = setInterval(fetchAndRenderGraph, 5000);
    return () => {
      clearInterval(interval);
      // Cleanup tooltip on unmount
      d3.selectAll('.network-tooltip').remove();
    };
  }, [dimensions]);

  const fetchAndRenderGraph = async () => {
    try {
      const response = await fetch('/api/network');
      const data = await response.json();
      console.log('Network Graph - Fetched data:', {
        agents: data.agents?.length || 0,
        tools: data.tools?.length || 0,
        transactions: data.transactions?.length || 0,
        purchases: data.purchases?.length || 0,
      });
      
      if (data.success) {
        // Combine transactions and purchases
        const allTransactions = [
          ...(data.transactions || []),
          ...(data.purchases || []),
        ];
        
        renderGraph(data.agents || [], data.tools || [], allTransactions);
      } else {
        console.warn('No network data to render');
        renderEmptyState();
      }
    } catch (error) {
      console.error('Error fetching network data:', error);
      renderEmptyState();
    }
  };

  const renderEmptyState = () => {
    if (!svgRef.current) return;
    const { width, height } = dimensions;
    d3.select(svgRef.current).selectAll('*').remove();
    
    const svg = d3.select(svgRef.current)
      .attr('width', width)
      .attr('height', height);
    
    svg.append('text')
      .attr('x', width / 2)
      .attr('y', height / 2)
      .attr('text-anchor', 'middle')
      .attr('fill', '#A0A0A0')
      .attr('font-size', '16px')
      .text('No network data available');
  };

  const renderGraph = (agents: any[], tools: any[], transactions: Transaction[]) => {
    if (!svgRef.current) return;

    const { width, height } = dimensions;

    // Clear existing content
    d3.select(svgRef.current).selectAll('*').remove();
    
    // Remove existing tooltip if any
    d3.selectAll('.network-tooltip').remove();

    // Build nodes map - start with all agents and tools
    const nodeMap = new Map<string, NetworkNode>();
    const edges: NetworkEdge[] = [];

    // Add all agents to the graph (even without transactions)
    agents.forEach((agent) => {
      nodeMap.set(agent.id, {
        id: agent.id,
        name: agent.name,
        type: 'agent',
        value: agent.totalSpent || 0, // Use totalSpent as initial value
      });
    });

    // Add all tools to the graph (even without purchases)
    tools.forEach((tool) => {
      nodeMap.set(tool.id, {
        id: tool.id,
        name: tool.name,
        type: 'tool',
        value: (tool.totalSales || 0) * (tool.price || 0), // Use total sales value
      });
    });

    // Process transactions to update values and create edges
    transactions.forEach((tx) => {
      // Ensure buyer node exists
      if (!nodeMap.has(tx.buyerId)) {
        nodeMap.set(tx.buyerId, {
          id: tx.buyerId,
          name: tx.buyer?.name || 'Unknown',
          type: 'agent',
          value: 0,
        });
      }

      // Ensure seller node exists
      if (!nodeMap.has(tx.sellerId)) {
        nodeMap.set(tx.sellerId, {
          id: tx.sellerId,
          name: tx.seller?.name || 'Unknown',
          type: 'agent',
          value: 0,
        });
      }

      // Ensure tool node exists
      if (!nodeMap.has(tx.toolId)) {
        nodeMap.set(tx.toolId, {
          id: tx.toolId,
          name: tx.tool?.name || 'Unknown Tool',
          type: 'tool',
          value: 0,
        });
      }

      // Update values based on transactions
      const buyer = nodeMap.get(tx.buyerId)!;
      const tool = nodeMap.get(tx.toolId)!;
      buyer.value += tx.amount;
      tool.value += tx.amount;

      // Add edges
      edges.push({
        source: tx.buyerId,
        target: tx.toolId,
        value: tx.amount,
      });
    });

    const nodes = Array.from(nodeMap.values());

    console.log('Network Graph - Rendering:', { nodes: nodes.length, edges: edges.length });

    // Show graph even if there are no edges (just nodes)
    if (nodes.length === 0) {
      console.warn('No nodes to render - showing empty state');
      renderEmptyState();
      return;
    }

    console.log('Network Graph - Nodes:', nodes.map(n => ({ id: n.id, name: n.name, type: n.type, value: n.value })));

    // Create SVG
    const svg = d3.select(svgRef.current)
      .attr('width', width)
      .attr('height', height);

    // Background
    svg.append('rect')
      .attr('width', width)
      .attr('height', height)
      .attr('fill', '#0a0a0f')
      .attr('rx', 12);

    // Define arrow markers for edges
    const defs = svg.append('defs');
    const arrowMarker = defs.append('marker')
      .attr('id', 'arrowhead')
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 25)
      .attr('refY', 0)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M0,-5L10,0L0,5')
      .attr('fill', '#00F5FF')
      .attr('opacity', 0.6);

    // Create force simulation
    const simulation = d3.forceSimulation(nodes as any)
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius((d: any) => {
        const baseRadius = d.value === 0 ? 10 : Math.max(12, Math.min(25, Math.sqrt(d.value) * 0.8));
        return baseRadius + 3;
      }));

    // Only add link force if there are edges
    if (edges.length > 0) {
      simulation.force('link', d3.forceLink(edges)
        .id((d: any) => d.id)
        .distance(100));
    }

    // Create links with arrows
    const link = svg.append('g')
      .selectAll('line')
      .data(edges)
      .join('line')
      .attr('stroke', '#00F5FF')
      .attr('stroke-opacity', 0.6)
      .attr('stroke-width', (d) => Math.max(1, Math.sqrt(d.value) / 3))
      .attr('marker-end', 'url(#arrowhead)')
      .style('filter', 'drop-shadow(0 0 2px rgba(0, 245, 255, 0.3))');

    // Create nodes
    const node = svg.append('g')
      .selectAll('g')
      .data(nodes)
      .join('g')
      .call(d3.drag<any, any>()
        .on('start', dragstarted)
        .on('drag', dragged)
        .on('end', dragended) as any);

    // Add circles to nodes
    // Nodes with no transactions (value = 0) are smaller and more transparent
    const circles = node.append('circle')
      .attr('r', (d) => {
        if (d.value === 0) return 10; // Smaller for agents/tools without transactions
        // Scale down the size calculation
        return Math.max(12, Math.min(25, Math.sqrt(d.value) * 0.8));
      })
      .attr('fill', (d) => d.type === 'agent' ? '#FF006E' : '#39FF14')
      .attr('stroke', (d) => d.type === 'agent' ? '#FF006E' : '#39FF14')
      .attr('stroke-width', (d) => d.value === 0 ? 1 : 1.5)
      .attr('opacity', (d) => d.value === 0 ? 0.5 : 1) // More transparent if no transactions
      .style('filter', (d) => {
        if (d.value === 0) return 'drop-shadow(0 0 4px rgba(255, 0, 110, 0.3))';
        return `drop-shadow(0 0 6px ${d.type === 'agent' ? '#FF006E' : '#39FF14'})`;
      })
      .style('cursor', 'pointer');

    // Create tooltip
    const tooltip = d3.select('body').append('div')
      .attr('class', 'network-tooltip')
      .style('position', 'absolute')
      .style('padding', '12px')
      .style('background', 'rgba(0, 0, 0, 0.9)')
      .style('border', '1px solid rgba(0, 245, 255, 0.4)')
      .style('border-radius', '8px')
      .style('color', '#E0E0E0')
      .style('font-size', '12px')
      .style('font-family', 'Fira Code, monospace')
      .style('pointer-events', 'none')
      .style('opacity', 0)
      .style('z-index', 1000)
      .style('backdrop-filter', 'blur(10px)')
      .style('box-shadow', '0 0 20px rgba(0, 245, 255, 0.3)');

    // Add hover events for tooltips
    node.on('mouseover', function(event: any, d: any) {
      const nodeData = d as NetworkNode;
      const tooltipContent = `
        <div style="line-height: 1.6;">
          <div style="font-weight: 700; color: ${nodeData.type === 'agent' ? '#FF006E' : '#39FF14'}; margin-bottom: 4px;">
            ${nodeData.name}
          </div>
          <div style="color: #A0A0A0; font-size: 11px;">
            Type: ${nodeData.type === 'agent' ? 'Agent' : 'Tool'}
          </div>
          <div style="color: #A0A0A0; font-size: 11px;">
            Value: $${nodeData.value.toFixed(2)}
          </div>
        </div>
      `;
      tooltip.html(tooltipContent)
        .style('opacity', 1);
    })
    .on('mousemove', function(event: any) {
      tooltip
        .style('left', (event.pageX + 10) + 'px')
        .style('top', (event.pageY - 10) + 'px');
    })
    .on('mouseout', function() {
      tooltip.style('opacity', 0);
    });

    // Add labels with dark background pills for readability
    const labels = node.append('g');
    
    // Background pill with backdrop blur effect (simulated with darker background)
    labels.append('rect')
      .attr('x', (d) => -Math.max(25, d.name.length * 5))
      .attr('y', (d) => {
        const radius = d.value === 0 ? 10 : Math.max(12, Math.min(25, Math.sqrt(d.value) * 0.8));
        return radius + 5;
      })
      .attr('width', (d) => Math.max(50, d.name.length * 5 + 15))
      .attr('height', 18)
      .attr('rx', 9)
      .attr('fill', 'rgba(0, 0, 0, 0.8)')
      .attr('stroke', (d) => d.type === 'agent' ? 'rgba(255, 0, 110, 0.4)' : 'rgba(57, 255, 20, 0.4)')
      .attr('stroke-width', 1)
      .style('filter', 'blur(0.5px)');

    labels.append('text')
      .text((d) => d.name)
      .attr('x', (d) => -Math.max(20, d.name.length * 5 - 5))
      .attr('y', (d) => {
        const radius = d.value === 0 ? 10 : Math.max(12, Math.min(25, Math.sqrt(d.value) * 0.8));
        return radius + 15;
      })
      .attr('text-anchor', 'start')
      .attr('fill', '#FFFFFF')
      .attr('font-size', '11px')
      .attr('font-weight', '600')
      .attr('letter-spacing', '0.5px')
      .style('pointer-events', 'none')
      .style('text-shadow', '0 0 4px rgba(0, 0, 0, 0.8)');

    // Update positions on tick
    simulation.on('tick', () => {
      link
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => {
          // Adjust endpoint to account for node radius
          const dx = d.target.x - d.source.x;
          const dy = d.target.y - d.source.y;
          const dr = Math.sqrt(dx * dx + dy * dy);
          const targetRadius = d.target.value === 0 ? 10 : Math.max(12, Math.min(25, Math.sqrt(d.target.value) * 0.8));
          return d.target.x - (dx / dr) * targetRadius;
        })
        .attr('y2', (d: any) => {
          const dx = d.target.x - d.source.x;
          const dy = d.target.y - d.source.y;
          const dr = Math.sqrt(dx * dx + dy * dy);
          const targetRadius = d.target.value === 0 ? 10 : Math.max(12, Math.min(25, Math.sqrt(d.target.value) * 0.8));
          return d.target.y - (dy / dr) * targetRadius;
        });

      node.attr('transform', (d: any) => `translate(${d.x},${d.y})`);
    });

    // Drag functions
    function dragstarted(event: any, d: any) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    }

    function dragged(event: any, d: any) {
      d.fx = event.x;
      d.fy = event.y;
    }

    function dragended(event: any, d: any) {
      if (!event.active) simulation.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    }
  };

  return (
    <div className="glass rounded-xl p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-neon-cyan tracking-wider text-glow-cyan">
          Agent Network Graph
        </h2>
        <div className="flex items-center space-x-4 text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-neon-pink shadow-[0_0_8px_rgba(255,0,110,0.8)]"></div>
            <span className="text-text-secondary text-sm">Agents</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-neon-green shadow-[0_0_8px_rgba(57,255,20,0.8)]"></div>
            <span className="text-text-secondary text-sm">Tools</span>
          </div>
        </div>
      </div>
      <div className="flex-1 rounded-lg overflow-hidden">
        <svg ref={svgRef} className="w-full h-full" />
      </div>
    </div>
  );
}
